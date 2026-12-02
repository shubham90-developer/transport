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
exports.deleteIndustriesWeServeById = exports.updateIndustriesWeServeById = exports.getIndustriesWeServeById = exports.getAllIndustriesWeServe = exports.createIndustriesWeServe = void 0;
const industriesWeServe_model_1 = require("./industriesWeServe.model");
const industriesWeServe_validation_1 = require("./industriesWeServe.validation");
const appError_1 = require("../../errors/appError");
const cloudinary_helpers_1 = require("../../utils/cloudinary.helpers");
const TEXT_FIELDS = ["title", "subtitle", "shortdesc", "titleDesc"];
const getUploadedUrls = (req) => (Array.isArray(req.files) ? req.files : []).map((f) => f.path);
const deleteMany = (urls) => __awaiter(void 0, void 0, void 0, function* () {
    yield Promise.all(urls.map((u) => (0, cloudinary_helpers_1.deleteCloudinaryImage)(u)));
});
// Industries without an `img` URL get the uploaded files, in order.
const buildIndustries = (req) => {
    var _a;
    const raw = (0, cloudinary_helpers_1.parseJson)((_a = req.body) === null || _a === void 0 ? void 0 : _a.industries, "industries");
    if (raw === undefined)
        return undefined;
    if (!Array.isArray(raw)) {
        throw new appError_1.appError("industries must be an array", 400);
    }
    const files = getUploadedUrls(req);
    let next = 0;
    const industries = raw.map((item) => {
        var _a;
        return (Object.assign(Object.assign({}, item), { img: (_a = item === null || item === void 0 ? void 0 : item.img) !== null && _a !== void 0 ? _a : files[next++] }));
    });
    if (next !== files.length) {
        throw new appError_1.appError("Number of uploaded images must match industries without an img URL", 400);
    }
    return industries;
};
const buildPayload = (req) => {
    var _a;
    const body = (_a = req.body) !== null && _a !== void 0 ? _a : {};
    const payload = {};
    for (const f of TEXT_FIELDS)
        payload[f] = body[f];
    payload.industries = buildIndustries(req);
    return payload;
};
const createIndustriesWeServe = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = industriesWeServe_validation_1.industriesWeServeSchema.parse(buildPayload(req));
        const created = yield industriesWeServe_model_1.IndustriesWeServe.create(data);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Industries we serve created successfully",
            data: created,
        });
    }
    catch (error) {
        yield deleteMany(getUploadedUrls(req)); // only uploaded files
        next(error);
    }
});
exports.createIndustriesWeServe = createIndustriesWeServe;
const getAllIndustriesWeServe = (_req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = yield industriesWeServe_model_1.IndustriesWeServe.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length
                ? "Industries we serve retrieved successfully"
                : "No industries we serve found",
            data,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllIndustriesWeServe = getAllIndustriesWeServe;
const getIndustriesWeServeById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const doc = yield industriesWeServe_model_1.IndustriesWeServe.findById(req.params.id);
        if (!doc)
            return next(new appError_1.appError("Industries we serve not found", 404));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Industries we serve retrieved successfully",
            data: doc,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getIndustriesWeServeById = getIndustriesWeServeById;
const updateIndustriesWeServeById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const existing = yield industriesWeServe_model_1.IndustriesWeServe.findById(req.params.id);
        if (!existing) {
            yield deleteMany(getUploadedUrls(req));
            return next(new appError_1.appError("Industries we serve not found", 404));
        }
        const validated = industriesWeServe_validation_1.industriesWeServeUpdateSchema.parse(buildPayload(req));
        // Only keep fields that were actually provided
        const $set = Object.fromEntries(Object.entries(validated).filter(([, v]) => v !== undefined));
        if (Object.keys($set).length === 0) {
            yield deleteMany(getUploadedUrls(req));
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield industriesWeServe_model_1.IndustriesWeServe.findByIdAndUpdate(req.params.id, { $set }, { new: true, runValidators: true });
        if (!updated) {
            yield deleteMany(getUploadedUrls(req));
            return next(new appError_1.appError("Industries we serve not found", 404));
        }
        // Delete images that were dropped, only after a successful DB update
        if (validated.industries) {
            const kept = new Set(validated.industries.map((i) => i.img));
            const removed = existing.industries
                .map((i) => i.img)
                .filter((url) => !kept.has(url));
            yield deleteMany(removed);
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Industries we serve updated successfully",
            data: updated,
        });
    }
    catch (error) {
        yield deleteMany(getUploadedUrls(req)); // don't orphan new uploads
        next(error);
    }
});
exports.updateIndustriesWeServeById = updateIndustriesWeServeById;
const deleteIndustriesWeServeById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const doc = yield industriesWeServe_model_1.IndustriesWeServe.findByIdAndDelete(req.params.id);
        if (!doc)
            return next(new appError_1.appError("Industries we serve not found", 404));
        yield deleteMany(doc.industries.map((i) => i.img));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Industries we serve deleted successfully",
            data: doc,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteIndustriesWeServeById = deleteIndustriesWeServeById;
