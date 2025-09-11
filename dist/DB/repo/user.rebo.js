"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRepo = void 0;
const error_response_1 = require("../../utils/response/error.response");
const db_rebo_1 = require("./db.rebo");
class UserRepo extends db_rebo_1.DbRepo {
    model;
    constructor(model) {
        super(model);
        this.model = model;
    }
    async createUser({ data, options }) {
        const [user] = await this.create({ data, options }) || [];
        if (!user) {
            throw new error_response_1.BadRequestError("Failed to create user");
        }
        return user;
    }
}
exports.UserRepo = UserRepo;
