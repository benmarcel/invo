import User  from "./users.schema";
import type { IUser } from "./users.schema";
import { AppError } from "../../middlewares/error/app.error";
export class UserService {
static async createSingleUser(userData: IUser) {

    try {
        const newUser = new User(userData);
        await newUser.save();
        const userObject = newUser.toObject() as Partial<IUser>;
        delete userObject.passwordHash;
        return userObject;
    } catch (error) {
        throw new AppError("Failed to create user", 500);
    }
}

  // Additional methods for updating, deleting, etc. can be added here
}