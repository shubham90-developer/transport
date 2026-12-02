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
exports.deleteFaq = exports.updateFaq = exports.getFaqById = exports.getAllFaq = exports.createFaq = void 0;
const faq_model_1 = require("./faq.model");
const appError_1 = require("../../errors/appError");
const faq_validation_1 = require("./faq.validation");
const createFaq = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validateData = faq_validation_1.faqSchema.parse(req.body);
        const existing = yield faq_model_1.Faq.findOne({
            question: validateData.question,
            isDeleted: { $ne: true },
        });
        if (existing) {
            return next(new appError_1.appError("FAQ already exists", 400));
        }
        const created = yield faq_model_1.Faq.create(validateData);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "FAQ created successfully",
            data: created,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createFaq = createFaq;
const getAllFaq = (_req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = yield faq_model_1.Faq.find({ isDeleted: { $ne: true } }).sort({
            createdAt: -1,
        });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length > 0 ? "FAQ retrieved successfully" : "No FAQ found",
            data,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllFaq = getAllFaq;
const getFaqById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const faq = yield faq_model_1.Faq.findOne({
            _id: req.params.id,
            isDeleted: { $ne: true },
        });
        if (!faq) {
            return next(new appError_1.appError("FAQ not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "FAQ retrieved successfully",
            data: faq,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getFaqById = getFaqById;
const updateFaq = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validated = faq_validation_1.updateFaqSchema.parse(req.body);
        // Only keep fields that were actually provided
        const $set = Object.fromEntries(Object.entries(validated).filter(([, v]) => v !== undefined));
        if (Object.keys($set).length === 0) {
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield faq_model_1.Faq.findOneAndUpdate({ _id: req.params.id }, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("FAQ not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "FAQ updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateFaq = updateFaq;
const deleteFaq = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const faq = yield faq_model_1.Faq.findOneAndDelete({ _id: req.params.id });
        if (!faq) {
            return next(new appError_1.appError("FAQ not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "FAQ deleted successfully",
            data: faq,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteFaq = deleteFaq;
