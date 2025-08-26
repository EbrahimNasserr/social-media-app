"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const userSchema = new mongoose_1.default.Schema({
    name: {
        type: String,
        required: true,
        minlength: [3, "Name must be at least 3 characters long"],
        maxlength: [30, "Name must be at most 30 characters long"],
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
    password: {
        type: String,
        required: true,
        minlength: [8, "Password must be at least 8 characters long"],
    },
    confirmPassword: {
        type: String,
        required: true,
        validate: {
            validator: function (val) {
                return val === this.password;
            },
            message: "Passwords do not match",
        },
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
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });
const UserModel = mongoose_1.default.model("User", userSchema);
UserModel.syncIndexes();
exports.default = UserModel;
