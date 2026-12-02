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
exports.updatePrivacyPolicy = exports.getPrivacyPolicyById = exports.getAllPrivacyPolicy = exports.createPrivacyPolicy = void 0;
const appError_1 = require("../../errors/appError");
const sanitize_helpers_1 = require("../../utils/sanitize.helpers");
const privacypolicy_validation_1 = require("./privacypolicy.validation");
const privacypolicy_model_1 = require("./privacypolicy.model");
const createPrivacyPolicy = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validateData = privacypolicy_validation_1.privacySchema.parse(req.body);
        // only the HTML field needs sanitizing
        validateData.content = (0, sanitize_helpers_1.cleanHtml)(validateData.content);
        const created = yield privacypolicy_model_1.Privacy.create(validateData);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Privacy policy created successfully",
            data: created,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createPrivacyPolicy = createPrivacyPolicy;
const getAllPrivacyPolicy = (_req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = yield privacypolicy_model_1.Privacy.find({ isDeleted: { $ne: true } }).sort({
            createdAt: -1,
        });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length > 0
                ? "Privacy policy retrieved successfully"
                : "No privacy policy found",
            data,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllPrivacyPolicy = getAllPrivacyPolicy;
const getPrivacyPolicyById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const doc = yield privacypolicy_model_1.Privacy.findOne({
            _id: req.params.id,
            isDeleted: { $ne: true },
        });
        if (!doc) {
            return next(new appError_1.appError("Privacy policy not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Privacy policy retrieved successfully",
            data: doc,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getPrivacyPolicyById = getPrivacyPolicyById;
const updatePrivacyPolicy = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validated = privacypolicy_validation_1.updatePrivacySchema.parse(req.body);
        if (validated.content)
            validated.content = (0, sanitize_helpers_1.cleanHtml)(validated.content);
        // Only keep fields that were actually provided
        const $set = Object.fromEntries(Object.entries(validated).filter(([, v]) => v !== undefined));
        if (Object.keys($set).length === 0) {
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield privacypolicy_model_1.Privacy.findOneAndUpdate({ _id: req.params.id }, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("Privacy policy not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Privacy policy updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updatePrivacyPolicy = updatePrivacyPolicy;
