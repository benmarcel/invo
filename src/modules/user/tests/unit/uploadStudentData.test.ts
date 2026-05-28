import {Readable} from "stream";
import fs from "fs";
import { UserService } from "../../user.service";
import Student from "../../student-schema"

jest.mock("../../student-schema");

function writeTempCSV(content: any) {
    const path = `/temp/test-${Date.now()}.csv`;
    fs.writeFileSync(path, content);
    return path;
}

// Cleanup temp files after each test
afterEach(() => jest.clearAllMocks());

const VALID_HEADERS = 'schoolId,firstName,lastName,email,gender,faculty,department,currentLevel,admissionYear\n' 

const validRow = (override = {}) => {
    return {
        schoolId: `SCH${Math.floor(Math.random() * 10000)}`,
        firstName: "John",
        lastName: "Doe",
        email: `john.doe${Math.floor(Math.random() * 10000)}@example.com`,
        gender: "male",
        faculty: "Engineering",
        department: "Computer Science",
        currentLevel: 300,
        admissionYear: 2020,
        ...override
    }
}

function rowToCSVLine(row: Record<string, any>) {
    return  Object.values(row).join(",") + "\n";
}

describe('validation', () => {
  it('skips rows with missing required fields', async () => {
    const csv = VALID_HEADERS + ',Ada,Lovelace,ada@uni.edu,female,Engineering,CS,300,2022\n'; // schoolId empty
    const path = writeTempCSV(csv);
    (Student.insertMany as jest.Mock).mockResolvedValue([]);

    const summary = await UserService.uploadStudentsData(path, 'inst-1');

    expect(summary.total_rows).toBe(1);
    expect(summary.skipped).toBe(1);
    expect(summary.reasons.missing_fields).toBe(1);
    expect(Student.insertMany).not.toHaveBeenCalled(); // nothing valid to insert
  });

  it('skips rows where currentLevel is not a number', async () => {
    const row = rowToCSVLine(validRow({ currentLevel: 'THREE-HUNDRED' }));
    const path = writeTempCSV(VALID_HEADERS + row + '\n');
    (Student.insertMany as jest.Mock).mockResolvedValue([]);

    const summary = await UserService.uploadStudentsData(path, 'inst-1');

    expect(summary.skipped).toBe(1);
    expect(summary.reasons.malformed_row).toBe(1);
  });

  it('skips rows where admissionYear is not a number', async () => {
    const row = rowToCSVLine(validRow({ admissionYear: 'two-thousand' }));
    const path = writeTempCSV(VALID_HEADERS + row + '\n');
    (Student.insertMany as jest.Mock).mockResolvedValue([]);

    const summary = await UserService.uploadStudentsData(path, 'inst-1');

    expect(summary.skipped).toBe(1);
    expect(summary.reasons.malformed_row).toBe(1);
  });

  it('inserts a fully valid row', async () => {
    const row = rowToCSVLine(validRow());
    const path = writeTempCSV(VALID_HEADERS + row + '\n');
    (Student.insertMany as jest.Mock).mockResolvedValue([{ _id: '1' }]);

    const summary = await UserService.uploadStudentsData(path, 'inst-1');

    expect(summary.total_rows).toBe(1);
    expect(summary.inserted).toBe(1);
    expect(summary.skipped).toBe(0);
  });

  it('handles a mix of valid and invalid rows correctly', async () => {
    const good = rowToCSVLine(validRow());
    const bad  = ',Ada,Lovelace,ada@uni.edu,female,Engineering,CS,300,2022'; // missing schoolId
    const path = writeTempCSV(VALID_HEADERS + good + '\n' + bad + '\n');
    (Student.insertMany as jest.Mock).mockResolvedValue([{ _id: '1' }]);

    const summary = await UserService.uploadStudentsData(path, 'inst-1');

    expect(summary.total_rows).toBe(2);
    expect(summary.inserted).toBe(1);
    expect(summary.skipped).toBe(1);
  });
});

describe('batch flushing', () => {
  // Generate N valid CSV rows as a string
  function makeRows(n: number): string {
    return Array.from({ length: n }, (_, i) =>
      rowToCSVLine(validRow({ schoolId: `S${i}`, email: `s${i}@uni.edu` }))
    ).join('\n');
  }

  it('flushes mid-stream when BATCH_SIZE is reached', async () => {
    // 1001 rows: one mid-stream flush at 1000, one tail flush with 1 row
    const path = writeTempCSV(VALID_HEADERS + makeRows(1001) + '\n');

    (Student.insertMany as jest.Mock)
      .mockResolvedValueOnce(Array(1000).fill({ _id: 'x' })) // first flush
      .mockResolvedValueOnce([{ _id: 'x' }]);                // tail flush

    const summary = await UserService.uploadStudentsData(path, 'inst-1');

    expect(Student.insertMany).toHaveBeenCalledTimes(2);
    expect(summary.inserted).toBe(1001);
  });

  it('counts duplicate errors from writeErrors correctly', async () => {
    const path = writeTempCSV(VALID_HEADERS + makeRows(3) + '\n');

    // Simulate MongoDB reporting 1 duplicate out of 3
    const bulkError = {
      writeErrors: [{ code: 11000, index: 1 }],
    };
    (Student.insertMany as jest.Mock).mockRejectedValue(bulkError);

    const summary = await UserService.uploadStudentsData(path, 'inst-1');

    expect(summary.skipped).toBe(1);
    expect(summary.reasons.duplicate_field).toBe(1);
    expect(summary.inserted).toBe(2); // 3 total - 1 failed
  });

  it('resolves even when the tail batch is empty', async () => {
    // Exactly BATCH_SIZE rows — tail chunk will be empty
    const path = writeTempCSV(VALID_HEADERS + makeRows(1000) + '\n');
    (Student.insertMany as jest.Mock).mockResolvedValue(Array(1000).fill({ _id: 'x' }));

    const summary = await UserService.uploadStudentsData(path, 'inst-1');

    // insertMany called exactly once (the mid-stream flush), not twice
    expect(Student.insertMany).toHaveBeenCalledTimes(1);
    expect(summary.inserted).toBe(1000);
  });
});


describe('error handling', () => {
  it('rejects the promise if the file does not exist', async () => {
    await expect(
      UserService.uploadStudentsData('/tmp/nonexistent-file.csv', 'inst-1')
    ).rejects.toThrow();
  });

  it('continues streaming after a non-duplicate insertMany error', async () => {
    // A network error on the first batch should not hang the stream
    const path = writeTempCSV(VALID_HEADERS + rowToCSVLine(validRow()) + '\n');
    (Student.insertMany as jest.Mock).mockRejectedValue(new Error('network timeout'));

    // Should resolve (not hang), even though insertion failed
    await expect(
      UserService.uploadStudentsData(path, 'inst-1')
    ).resolves.toBeDefined();
  });
});


