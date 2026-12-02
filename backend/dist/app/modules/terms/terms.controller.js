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
exports.updateTerms = exports.getAllTerms = exports.createTerms = void 0;
const appError_1 = require("../../errors/appError");
const sanitize_helpers_1 = require("../../utils/sanitize.helpers");
const terms_validation_1 = require("./terms.validation");
const terms_model_1 = require("./terms.model");
const createTerms = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validateData = terms_validation_1.termsSchema.parse(req.body);
        // only the HTML field needs sanitizing
        validateData.content = (0, sanitize_helpers_1.cleanHtml)(validateData.content);
        const created = yield terms_model_1.Terms.create(validateData);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Terms created successfully",
            data: created,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createTerms = createTerms;
const getAllTerms = (_req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = yield terms_model_1.Terms.find({ isDeleted: { $ne: true } }).sort({
            createdAt: -1,
        });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length > 0 ? "Terms retrieved successfully" : "No Terms found",
            data,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllTerms = getAllTerms;
const updateTerms = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validated = terms_validation_1.updateTermsSchema.parse(req.body);
        if (validated.content)
            validated.content = (0, sanitize_helpers_1.cleanHtml)(validated.content);
        // Only keep fields that were actually provided
        const $set = Object.fromEntries(Object.entries(validated).filter(([, v]) => v !== undefined));
        if (Object.keys($set).length === 0) {
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield terms_model_1.Terms.findOneAndUpdate({ _id: req.params.id }, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("Terms not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Terms updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateTerms = updateTerms;
