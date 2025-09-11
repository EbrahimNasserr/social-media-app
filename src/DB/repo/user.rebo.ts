import { CreateOptions, HydratedDocument, Model } from "mongoose";
import { BadRequestError } from "../../utils/response/error.response";
import { DbRepo } from "./db.rebo";
import { IUser } from "../models/User.model";

export class UserRepo extends DbRepo<IUser> {
  constructor(protected override model: Model<IUser>) {
    super(model);
  }

  async createUser({data , options}: {data: Partial<IUser>[], options?: CreateOptions}): Promise<HydratedDocument<IUser>> {
    const [user] =  await this.create({data, options}) || [];
    if(!user) {
     throw new BadRequestError("Failed to create user");
    }
    return user;
 }
}