import { HydratedDocument, model, Schema, Types } from "mongoose";

export interface IToken {
  jti: string;
  expiresIn: number;
  userId: Types.ObjectId;
}

const tokenSchema = new Schema<IToken>({
    jti: {
        type: String,
        required: true,
        unique: true,
    },
    expiresIn: {
        type: Number,
        required: true,
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
} , { timestamps: true });

const TokenModel = model<IToken>("Token", tokenSchema);
export type HToken = HydratedDocument<IToken>;
export default TokenModel;