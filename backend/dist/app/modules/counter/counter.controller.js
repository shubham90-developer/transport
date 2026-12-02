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
exports.updateCounter = exports.getAllCounterData = exports.createCounter = void 0;
const counter_model_1 = require("./counter.model");
const appError_1 = require("../../errors/appError");
const counter_validation_1 = require("./counter.validation");
const createCounter = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = counter_validation_1.counterSchema.parse(req.body);
        const created = yield counter_model_1.Counter.create(data);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Counter created successfully",
            data: created,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createCounter = createCounter;
const getAllCounterData = (_req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = yield counter_model_1.Counter.find({ isDeleted: { $ne: true } }).sort({
            createdAt: -1,
        });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length
                ? "Counter retrieved successfully"
                : "No counter found",
            data,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllCounterData = getAllCounterData;
const updateCounter = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = counter_validation_1.updateCounterSchema.parse(req.body);
        if (Object.keys(data).length === 0) {
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield counter_model_1.Counter.findByIdAndUpdate(req.params.id, { $set: data }, { new: true, runValidators: true });
        if (!updated)
            return next(new appError_1.appError("Counter not found", 404));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Counter updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateCounter = updateCounter;
