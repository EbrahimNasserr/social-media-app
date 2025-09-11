"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DbRepo = void 0;
class DbRepo {
    model;
    constructor(model) {
        this.model = model;
    }
    async create({ data, options }) {
        return await this.model.create(data, options);
    }
    async findOne(query, select, options) {
        return await this.model.findOne(query).select(select || "").setOptions(options || {});
    }
    async findByIdAndUpdate(id, update, options) {
        return await this.model.findByIdAndUpdate(id, update).setOptions(options || {});
    }
    async updateOne(query, update, options) {
        return await this.model.updateOne(query, update).setOptions(options || {});
    }
}
exports.DbRepo = DbRepo;
