import { CreateOptions, FilterQuery, HydratedDocument, Model, ProjectionType, QueryOptions, UpdateQuery, UpdateWriteOpResult } from "mongoose";

export class DbRepo<TDocument> {
  constructor(protected readonly model: Model<TDocument>) {}

  async create({data , options}: {data: Partial<TDocument>[], options?: CreateOptions | undefined}): Promise<HydratedDocument<TDocument>[] | undefined> {
    return await this.model.create(data, options);
  }


  async findOne(query: FilterQuery<TDocument> , select?: ProjectionType<TDocument> , options?: QueryOptions<TDocument> | null): Promise<TDocument | null> {
    return await this.model.findOne(query).select(select || "").setOptions(options || {});
  }

  async findByIdAndUpdate(id: string, update: UpdateQuery<TDocument> , options?: QueryOptions<TDocument> | null): Promise<TDocument | null> {
    return await this.model.findByIdAndUpdate(id, update).setOptions(options || {});
  }

  async updateOne(query: FilterQuery<TDocument> , update: UpdateQuery<TDocument> , options?: QueryOptions<TDocument> | null): Promise<UpdateWriteOpResult> {
    return await this.model.updateOne(query, update).setOptions(options || {});
  }
}