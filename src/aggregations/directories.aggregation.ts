import { DB_COLLECTIONS } from "@/constants/database.constants.js";
import { PipelineStage, Types } from "mongoose";

export const getAllSubDirectoriesTreeAggregation = (
  directoryId: Types.ObjectId,
) => {
  const pipeline: PipelineStage[] = [
    {
      $match: {
        _id: new Types.ObjectId(directoryId),
      },
    },
    {
      $graphLookup: {
        from: DB_COLLECTIONS.DIRECTORY,
        startWith: "$_id",
        connectFromField: "_id",
        connectToField: "parent_directory",
        as: "subdirectories",
      },
    },
    {
      $project: {
        name: 1,
        _id: 1,
        path: 1,
        subdirectories: {
          _id: 1,
          name: 1,
          path: 1,
        },
      },
    },
  ];

  return pipeline;
};
