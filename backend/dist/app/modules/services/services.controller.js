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
exports.deleteServicesById = exports.updateServicesById = exports.getServicesById = exports.getAllServices = exports.createServices = void 0;
const services_model_1 = require("./services.model");
const services_validation_1 = require("./services.validation");
const appError_1 = require("../../errors/appError");
const cloudinary_helpers_1 = require("../../utils/cloudinary.helpers");
const TEXT_FIELDS = [
    "icon",
    "title",
    "subtitle",
    "shortdesc",
    "desc",
    "placeTitle",
    "placeSubTitle",
    "howItWorkTitle",
    "howItWorkSubTitle",
];
const SIMPLE_ARRAYS = ["keyPoints", "places", "howItWorks"];
const SINGLE_IMAGES = ["vectorImg", "img"];
const getFiles = (req) => { var _a; return (_a = req.files) !== null && _a !== void 0 ? _a : {}; };
const getUploaded = (req, field) => { var _a; return ((_a = getFiles(req)[field]) !== null && _a !== void 0 ? _a : []).map((f) => f.path); };
const allUploaded = (req) => Object.values(getFiles(req)).flatMap((arr) => arr.map((f) => f.path));
const deleteMany = (urls) => __awaiter(void 0, void 0, void 0, function* () {
    yield Promise.all(urls.map((u) => (0, cloudinary_helpers_1.deleteCloudinaryImage)(u)));
});
// Uploaded file wins; otherwise accept a URL sent in the body
const getSingleImage = (req, field) => { var _a, _b; return (_a = getUploaded(req, field)[0]) !== null && _a !== void 0 ? _a : (_b = req.body) === null || _b === void 0 ? void 0 : _b[field]; };
// whatsInclude items without an `img` URL get the uploaded files, in order
const buildWhatsInclude = (req) => {
    var _a;
    const raw = (0, cloudinary_helpers_1.parseJson)((_a = req.body) === null || _a === void 0 ? void 0 : _a.whatsInclude, "whatsInclude");
    const files = getUploaded(req, "whatsIncludeImages");
    if (raw === undefined) {
        if (files.length) {
            throw new appError_1.appError("whatsIncludeImages were uploaded without whatsInclude", 400);
        }
        return undefined;
    }
    if (!Array.isArray(raw)) {
        throw new appError_1.appError("whatsInclude must be an array", 400);
    }
    let idx = 0;
    const items = raw.map((item) => {
        var _a;
        return (Object.assign(Object.assign({}, item), { img: (_a = item === null || item === void 0 ? void 0 : item.img) !== null && _a !== void 0 ? _a : files[idx++] }));
    });
    if (idx !== files.length) {
        throw new appError_1.appError("Number of whatsIncludeImages must match whatsInclude items without an img URL", 400);
    }
    return items;
};
const buildPayload = (req) => {
    var _a;
    const body = (_a = req.body) !== null && _a !== void 0 ? _a : {};
    const payload = {};
    for (const f of TEXT_FIELDS)
        payload[f] = body[f];
    for (const f of SIMPLE_ARRAYS)
        payload[f] = (0, cloudinary_helpers_1.parseJson)(body[f], f);
    for (const f of SINGLE_IMAGES)
        payload[f] = getSingleImage(req, f);
    payload.whatsInclude = buildWhatsInclude(req);
    return payload;
};
const createServices = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = services_validation_1.servicesSchema.parse(buildPayload(req));
        const created = yield services_model_1.Services.create(data);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Service created successfully",
            data: created,
        });
    }
    catch (error) {
        yield deleteMany(allUploaded(req)); // only uploaded files
        next(error);
    }
});
exports.createServices = createServices;
const getAllServices = (_req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = yield services_model_1.Services.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length
                ? "Services retrieved successfully"
                : "No service found",
            data,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllServices = getAllServices;
const getServicesById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const doc = yield services_model_1.Services.findById(req.params.id);
        if (!doc)
            return next(new appError_1.appError("Service not found", 404));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Service retrieved successfully",
            data: doc,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getServicesById = getServicesById;
const updateServicesById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const existing = yield services_model_1.Services.findById(req.params.id);
        if (!existing) {
            yield deleteMany(allUploaded(req));
            return next(new appError_1.appError("Service not found", 404));
        }
        const validated = services_validation_1.servicesUpdateSchema.parse(buildPayload(req));
        // Only keep fields that were actually provided
        const $set = Object.fromEntries(Object.entries(validated).filter(([, v]) => v !== undefined));
        if (Object.keys($set).length === 0) {
            yield deleteMany(allUploaded(req));
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield services_model_1.Services.findByIdAndUpdate(req.params.id, { $set }, { new: true, runValidators: true });
        if (!updated) {
            yield deleteMany(allUploaded(req));
            return next(new appError_1.appError("Service not found", 404));
        }
        // Delete replaced / dropped images only after a successful DB update
        const stale = [];
        for (const f of SINGLE_IMAGES) {
            if (validated[f] && validated[f] !== existing[f])
                stale.push(existing[f]);
        }
        if (validated.whatsInclude) {
            const kept = new Set(validated.whatsInclude.map((i) => i.img));
            for (const item of existing.whatsInclude) {
                if (!kept.has(item.img))
                    stale.push(item.img);
            }
        }
        yield deleteMany(stale);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Service updated successfully",
            data: updated,
        });
    }
    catch (error) {
        yield deleteMany(allUploaded(req)); // don't orphan new uploads
        next(error);
    }
});
exports.updateServicesById = updateServicesById;
const deleteServicesById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const doc = yield services_model_1.Services.findByIdAndDelete(req.params.id);
        if (!doc)
            return next(new appError_1.appError("Service not found", 404));
        yield deleteMany([
            doc.vectorImg,
            doc.img,
            ...doc.whatsInclude.map((i) => i.img),
        ]);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Service deleted successfully",
            data: doc,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteServicesById = deleteServicesById;
