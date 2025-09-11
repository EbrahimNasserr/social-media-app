"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenRepo = void 0;
const db_rebo_1 = require("./db.rebo");
class TokenRepo extends db_rebo_1.DbRepo {
    model;
    constructor(model) {
        super(model);
        this.model = model;
    }
}
exports.TokenRepo = TokenRepo;
