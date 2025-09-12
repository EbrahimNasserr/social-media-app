import mongoose from "mongoose";
import { Types } from "mongoose";

export enum GenderEnum {
  male = "male",
  female = "female",
}

export enum RoleEnum {
  admin = "admin",
  user = "user",
}

export enum ProviderEnum {
  GOOGLE = "google",
  SYSTEM = "system",
}

export interface IUser {
  _id: Types.ObjectId;
  firstName: string;
  lastName: string;
  username?: string;
  email: string;
  phone?: string;
  address?: string;
  password: string;
  picture?: string;
  confirmEmail?: Date;
  confirmEmailOtp?: string;
  resetPasswordOtp?: string;
  changeCredentialsTime?: Date;
  gender?: GenderEnum;
  role?: RoleEnum;
  createdAt: Date;
  updatedAt?: Date;
  confirmEmailOtpExpiresAt?: Date;
  provider?: ProviderEnum;
  resetPasswordOtpExpiresAt?: Date;
}

const userSchema = new mongoose.Schema<IUser>(
  {
    firstName: {
      type: String,
      required: true,
      minlength: [3, "First name must be at least 3 characters long"],
      maxlength: [30, "First name must be at most 30 characters long"],
    },
    lastName: {
      type: String,
      required: true,
      minlength: [3, "Last name must be at least 3 characters long"],
      maxlength: [30, "Last name must be at most 30 characters long"],
    },
    email: {
      type: String,
      required: true,
      unique: true,
      minlength: [3, "Email must be at least 3 characters long"],
      maxlength: [30, "Email must be at most 30 characters long"],
    },
    phone: {
      type: String,
      required: true,
      minlength: [11, "Phone must be at least 11 characters long"],
    },
    address: {
      type: String,
    },
    password: {
      type: String,
      required: function () {
        return this.provider === ProviderEnum.GOOGLE ? false : true;
      },
      minlength: [8, "Password must be at least 8 characters long"],
    },
    picture: {
      type: String,
    },
    confirmEmail: {
      type: Date,
    },
    confirmEmailOtp: {
      type: String,
    },
    confirmEmailOtpExpiresAt: {
      type: Date,
    },
    resetPasswordOtp: {
      type: String,
    },
    resetPasswordOtpExpiresAt: {
      type: Date,
    },
    changeCredentialsTime: {
      type: Date,
    },
    gender: {
      type: String,
      enum: GenderEnum,
      default: GenderEnum.male,
    },
    role: {
      type: String,
      enum: RoleEnum,
      default: RoleEnum.user,
    },
    provider: {
      type: String,
      enum: ProviderEnum,
      default: ProviderEnum.SYSTEM,
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

userSchema.virtual("username").set(function (value: string) {
 const [firstName, lastName] = value.split(" ");
 this.set({firstName, lastName})
}).get(function () {
  return `${this.firstName} ${this.lastName}`;
});

const UserModel = mongoose.model<IUser>("User", userSchema);

UserModel.syncIndexes();

export default UserModel;
