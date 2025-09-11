import { Model } from "mongoose";
import { IToken as IDocument } from "../models/Token.model";
import { DbRepo } from "./db.rebo";

export class TokenRepo extends DbRepo<IDocument> {
  constructor(protected override model: Model<IDocument>) {
    super(model);
  }
}