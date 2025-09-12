"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProviderEnum = exports.RoleEnum = exports.GenderEnum = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
var GenderEnum;
(function (GenderEnum) {
    GenderEnum["male"] = "male";
    GenderEnum["female"] = "female";
})(GenderEnum || (exports.GenderEnum = GenderEnum = {}));
var RoleEnum;
(function (RoleEnum) {
    RoleEnum["admin"] = "admin";
    RoleEnum["user"] = "user";
})(RoleEnum || (exports.RoleEnum = RoleEnum = {}));
var ProviderEnum;
(function (ProviderEnum) {
    ProviderEnum["GOOGLE"] = "google";
    ProviderEnum["SYSTEM"] = "system";
})(ProviderEnum || (exports.ProviderEnum = ProviderEnum = {}));
const userSchema = new mongoose_1.default.Schema({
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
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });
userSchema.virtual("username").set(function (value) {
    const [firstName, lastName] = value.split(" ");
    this.set({ firstName, lastName });
}).get(function () {
    return `${this.firstName} ${this.lastName}`;
});
const UserModel = mongoose_1.default.model("User", userSchema);
UserModel.syncIndexes();
exports.default = UserModel;
