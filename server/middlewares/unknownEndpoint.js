import { ErrorHandler } from "../helpers/error.js";

const unknownEndpoint = (request, response) => {
  throw new ErrorHandler(401, "unknown endpoint");
};

export default unknownEndpoint;
