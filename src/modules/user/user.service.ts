import Auth from "./auth-schema";
import type { IAuth } from "./auth-schema";
import { AppError } from "../../middlewares/error/app.error";
import Student from "./student-schema";
import type { IStudent } from "./student-schema";
import Lecturer from "./lecturer-schema";
import bcrypt from "bcrypt";
import { parse } from "fast-csv";
import fs from "fs";

interface IngestionSummary {
  total_rows: number;
  inserted: number;
  skipped: number;
  reasons: {
    missing_fields: number;
    malformed_row: number;
    duplicate_field: number;
  };
}

export class UserService {
  static async signUp(userData: IAuth) {
    try {
      // check if user already exists
      const existingUser = await Auth.findOne({ authId: userData.authId });
      if (existingUser) {
        throw new AppError("User already exists, login instead", 400);
      }
      const role = userData.role;
      if (role === "student") {
        const isAStudent = await Student.find({ schoolId: userData.authId });
        if (isAStudent.length === 0) {
          throw new AppError(
            "Sorry this student does not exist for this institution",
            404,
          );
        }
        const passwordHash = await bcrypt.hash(userData.passwordHash, 10);
        const newUser = Auth.create({
          institutionId: isAStudent[0]?.institutionId,
          authId: userData.authId,
          passwordHash,
          role: userData.role,
        });
        return newUser;
      }
      const isALecturer = await Lecturer.find({ staffId: userData.authId });
      if (isALecturer.length === 0) {
        throw new AppError(
          "Sorry this lecturer does not exist for this institution",
          404,
        );
      }
      const passwordHash = await bcrypt.hash(userData.passwordHash, 10);
      const newUser = Auth.create({
        institutionId: isALecturer[0]?.institutionId,
        authId: userData.authId,
        passwordHash,
        role: userData.role,
      });
      return newUser;
    } catch (error) {
      throw new AppError("Failed to create user", 500);
    }
  }

  static async signIn(authId: string, password: string) {
    try {
      const user = await Auth.findOne({ authId });
      if (!user) {
        throw new AppError("User not found", 404);
      }
      const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
      if (!isPasswordValid) {
        throw new AppError("Invalid password", 401);
      }
      return user;
    } catch (error) {
      throw new AppError("Failed to sign in", 500);
    }
  }

  static async getStudentById(userId: string) {
    try {
      const student = await Student.findById(userId);
      if (!student) {
        throw new AppError("Student not found", 404);
      }
      return student;
    } catch (error) {
      throw new AppError("Failed to retrieve student", 500);
    }
  }

  static async getLecturerById(userId: string) {
    try {
      const lecturer = await Lecturer.findById(userId);
      if (!lecturer) {
        throw new AppError("Lecturer not found", 404);
      }
      return lecturer;
    } catch (error) {
      throw new AppError("Failed to retrieve lecturer", 500);
    }
  }

  static async getAllStudents(institutionId: string) {
    try {
      const students = await Student.find({ institutionId });
      return students;
    } catch (error) {
      throw new AppError("Failed to retrieve students", 500);
    }
  }

  static async getAllLecturers(institutionId: string) {
    try {
      const lecturers = await Lecturer.find({ institutionId });
      return lecturers;
    } catch (error) {
      throw new AppError("Failed to retrieve lecturers", 500);
    }
  }

  static async uploadStudentsData(
  filePath: string,
  institutionId: string,
): Promise<IngestionSummary> {
  const BATCH_SIZE = 500;
  const summary: IngestionSummary = {
    total_rows: 0,
    inserted: 0,
    skipped: 0,
    reasons: { missing_fields: 0, malformed_row: 0, duplicate_field: 0 },
  };

  let studentsDataChunk: object[] = [];

  return new Promise<IngestionSummary>((resolve, reject) => {
    let isWriting = false;
    let pendingFlush: Promise<void> = Promise.resolve();

    const stream = fs
      .createReadStream(filePath, { highWaterMark: 64 * 1024 })
      .on("error", reject);                        // ← file stream errors

    const csvStream = parse({ headers: true, trim: true }).on("error", reject);

    const flushBatch = (rows: object[]): Promise<void> =>
      Student.insertMany(rows, { ordered: false })
        .then((result) => { summary.inserted += result.length; })
        .catch((error: any) => {
          if (error.writeErrors) {
            error.writeErrors.forEach((e: any) => {
              if (e.code === 11000) {
                summary.skipped++;
                summary.reasons.duplicate_field++;
              }
            });
            summary.inserted += rows.length - error.writeErrors.length;
          } else {
            throw new AppError(error.message || "Failed to insert batch", 500, false);
          }
        });

    csvStream.on("data", (row: IStudent) => {
      summary.total_rows++;

      if (
        !row.schoolId || !row.firstName || !row.lastName ||
        !row.email || !row.gender || !row.faculty ||
        !row.department || !row.currentLevel || !row.admissionYear
      ) {
        summary.skipped++;
        summary.reasons.missing_fields++;
        return;
      }

      if (isNaN(Number(row.currentLevel)) || isNaN(Number(row.admissionYear))) {
        summary.skipped++;
        summary.reasons.malformed_row++;
        return;
      }

      studentsDataChunk.push({
        institutionId,
        schoolId:      row.schoolId,
        firstName:     row.firstName,
        lastName:      row.lastName,
        email:         row.email,
        gender:        row.gender.toLowerCase(),
        faculty:       row.faculty,
        department:    row.department,
        currentLevel:  Number(row.currentLevel),
        admissionYear: Number(row.admissionYear),
      });

      if (studentsDataChunk.length >= BATCH_SIZE && !isWriting) {
        csvStream.pause();
        isWriting = true;
        const toInsert = studentsDataChunk;
        studentsDataChunk = [];

        pendingFlush = flushBatch(toInsert).finally(() => {
          isWriting = false;
          csvStream.resume();
        });
      }
    });

    csvStream.on("end", () => {
      pendingFlush.finally(() => {
        if (studentsDataChunk.length > 0) {
          flushBatch(studentsDataChunk).finally(() => resolve(summary));
        } else {
          resolve(summary);
        }
      });
    });

    stream.pipe(csvStream);
  });
}
  // Additional methods for updating, deleting, etc. can be added here
}
