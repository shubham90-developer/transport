"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteSlidingTextById = exports.updateSlidingTextById = exports.getSlidingTextById = exports.getAllSlidingText = exports.createSlidingText = void 0;
const slidingText_model_1 = require("./slidingText.model");
const appError_1 = require("../../errors/appError");
const slidingText_validation_1 = require("./slidingText.validation");
const createSlidingText = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = slidingText_validation_1.slidingTextSchema.parse(req.body);
        const created = yield slidingText_model_1.SlidingText.create(data);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Sliding text created successfully",
            data: created,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createSlidingText = createSlidingText;
const getAllSlidingText = (_req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = yield slidingText_model_1.SlidingText.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length
                ? "Sliding text retrieved successfully"
                : "No sliding text found",
            data,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllSlidingText = getAllSlidingText;
const getSlidingTextById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const doc = yield slidingText_model_1.SlidingText.findById(req.params.id);
        if (!doc)
            return next(new appError_1.appError("Sliding text not found", 404));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Sliding text retrieved successfully",
            data: doc,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getSlidingTextById = getSlidingTextById;
const updateSlidingTextById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = slidingText_validation_1.slidingTextUpdateSchema.parse(req.body);
        if (Object.keys(data).length === 0) {
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield slidingText_model_1.SlidingText.findByIdAndUpdate(req.params.id, { $set: data }, { new: true, runValidators: true });
        if (!updated)
            return next(new appError_1.appError("Sliding text not found", 404));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Sliding text updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateSlidingTextById = updateSlidingTextById;
const deleteSlidingTextById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const doc = yield slidingText_model_1.SlidingText.findByIdAndDelete(req.params.id);
        if (!doc)
            return next(new appError_1.appError("Sliding text not found", 404));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Sliding text deleted successfully",
            data: doc,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteSlidingTextById = deleteSlidingTextById;
