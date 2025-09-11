"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DbRepo = void 0;
const error_response_1 = require("../../utils/response/error.response");
class DbRepo {
    model;
    constructor(model) {
        this.model = model;
    }
    async create({ data, options }) {
        return await this.model.create(data, options);
    }
    async createUser({ data, options }) {
        const [user] = await this.create({ data, options }) || [];
        if (!user) {
            throw new error_response_1.BadRequestError("Failed to create user");
        }
        return user;
    }
    async findOne(query) {
        return await this.model.findOne(query);
    }
    async findByIdAndUpdate(id, update) {
        return await this.model.findByIdAndUpdate(id, update);
    }
}
exports.DbRepo = DbRepo;
