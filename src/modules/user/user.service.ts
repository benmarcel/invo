import Auth from "./auth-schema";
import type { IAuth } from "./auth-schema";
import { AppError } from "../../middlewares/error/app.error";
import Student from "./student-schema";
import type { IStudent } from "./student-schema";
import Lecturer from "./lecturer-schema";
import bcrypt from "bcrypt";
import { parse } from "fast-csv";
import fs from "fs";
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

  static async uploadStudentsData(filePath: string, institutionId: string) {
    const BACH_SIZE = 1000;
    return new Promise((resolve, reject) =>{
      const studentsData: object[] = [];
      const isWriting = false;
      const stream = fs.createReadStream(filePath,{highWaterMark:1024 * 64});
      // reject promise if an error occured while parsing the file
      const csvStream = parse({headers: true, trim: true}).on("error", reject);

      csvStream.on("data", (row: IStudent) => {
        studentsData.push({
          institutionId,
          schoolId: row.schoolId,
          firstName: row.firstName,
          lastName: row.lastName,
          email: row.email,
          gender: row.gender,
          faculty: row.faculty,
          department: row.department,
          currentLevel: row.currentLevel,
          admissionYear: row.admissionYear,
        })
      })
    })

  }
  // Additional methods for updating, deleting, etc. can be added here
}
