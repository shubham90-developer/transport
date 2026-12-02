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
exports.deleteInquiryById = exports.getInquiryById = exports.getAllInquiries = exports.createInquiry = void 0;
const inquiryForm_model_1 = require("./inquiryForm.model");
const inquiryForm_validation_1 = require("./inquiryForm.validation");
const services_model_1 = require("../services/services.model"); // adjust path if needed
const appError_1 = require("../../errors/appError");
const cloudinary_helpers_1 = require("../../utils/cloudinary.helpers");
const FIELDS = [
    "requirements",
    "qty",
    "startDate",
    "typeOfWorkforce",
    "gender",
    "budget",
    "budgetType",
    "fullName",
    "email",
    "mobile",
    "alternateMobile",
    "companyName",
    "companyWeb",
    "companyEmail",
    "companyGST",
    "companyAddress",
    "country",
    "state",
    "city",
    "pincode",
    "landmark",
    "note",
];
const getUploaded = (req) => (Array.isArray(req.files) ? req.files : []).map((f) => f.path);
const deleteMany = (urls) => __awaiter(void 0, void 0, void 0, function* () {
    yield Promise.all(urls.map((u) => (0, cloudinary_helpers_1.deleteCloudinaryImage)(u)));
});
// services can arrive as: a JSON array, a JSON string, "id1,id2", or repeated form-data keys
const toArray = (value) => {
    if (value === undefined || value === "")
        return undefined;
    if (Array.isArray(value))
        return value.map(String);
    if (typeof value === "string") {
        if (value.trim().startsWith("[")) {
            try {
                return JSON.parse(value);
            }
            catch (_a) {
                throw new appError_1.appError("services must be valid JSON", 400);
            }
        }
        return value
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
    }
    return undefined;
};
const createInquiry = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const body = (_a = req.body) !== null && _a !== void 0 ? _a : {};
        const payload = {};
        for (const f of FIELDS)
            payload[f] = body[f];
        payload.services = toArray(body.services);
        payload.documents = getUploaded(req);
        const data = inquiryForm_validation_1.inquiryFormSchema.parse(payload);
        // make sure every selected service really exists
        const found = yield services_model_1.Services.countDocuments({
            _id: { $in: data.services },
        });
        if (found !== new Set(data.services).size) {
            throw new appError_1.appError("One or more selected services do not exist", 400);
        }
        const created = yield inquiryForm_model_1.InquiryForm.create(data);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Inquiry submitted successfully",
            data: created,
        });
    }
    catch (error) {
        yield deleteMany(getUploaded(req)); // don't orphan uploads
        next(error);
    }
});
exports.createInquiry = createInquiry;
const getAllInquiries = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { requirements, service } = req.query;
        const filter = {};
        if (requirements === "urgent" ||
            requirements === "not_urgent" ||
            requirements === "just_checking") {
            filter.requirements = requirements;
        }
        if (typeof service === "string" && service)
            filter.services = service;
        const data = yield inquiryForm_model_1.InquiryForm.find(filter)
            .populate("services", "title icon")
            .sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length
                ? "Inquiries retrieved successfully"
                : "No inquiry found",
            data,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllInquiries = getAllInquiries;
const getInquiryById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const doc = yield inquiryForm_model_1.InquiryForm.findById(req.params.id).populate("services", "title icon");
        if (!doc)
            return next(new appError_1.appError("Inquiry not found", 404));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Inquiry retrieved successfully",
            data: doc,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getInquiryById = getInquiryById;
const deleteInquiryById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const doc = yield inquiryForm_model_1.InquiryForm.findByIdAndDelete(req.params.id);
        if (!doc)
            return next(new appError_1.appError("Inquiry not found", 404));
        yield deleteMany(doc.documents);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Inquiry deleted successfully",
            data: doc,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteInquiryById = deleteInquiryById;
