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
exports.deleteBanner = exports.updateBanner = exports.getBannerById = exports.getAllBanners = exports.createBanner = void 0;
const banner_model_1 = require("./banner.model");
const banner_validation_1 = require("./banner.validation");
const appError_1 = require("../../errors/appError");
const cloudinary_helpers_1 = require("../../utils/cloudinary.helpers");
const TEXT_FIELDS = ["title", "subtitle", "quoteTitle"];
// Uploaded file wins; otherwise accept an `img` URL sent in the JSON body
const getImage = (req) => { var _a, _b, _c; return (_b = (_a = req.file) === null || _a === void 0 ? void 0 : _a.path) !== null && _b !== void 0 ? _b : (_c = req.body) === null || _c === void 0 ? void 0 : _c.img; };
const buildPayload = (req) => {
    var _a;
    const body = (_a = req.body) !== null && _a !== void 0 ? _a : {};
    const payload = {};
    for (const f of TEXT_FIELDS)
        payload[f] = body[f];
    payload.img = getImage(req);
    if (body.isDeleted !== undefined) {
        payload.isDeleted = body.isDeleted === true || body.isDeleted === "true";
    }
    return payload;
};
const createBanner = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        if (!getImage(req)) {
            return next(new appError_1.appError("Image is required", 400));
        }
        const data = banner_validation_1.bannerSchema.parse(buildPayload(req));
        const created = yield banner_model_1.Banner.create(data);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Banner created successfully",
            data: created,
        });
    }
    catch (error) {
        yield (0, cloudinary_helpers_1.deleteCloudinaryImage)((_a = req.file) === null || _a === void 0 ? void 0 : _a.path); // only delete uploaded files
        next(error);
    }
});
exports.createBanner = createBanner;
const getAllBanners = (_req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = yield banner_model_1.Banner.find({ isDeleted: { $ne: true } }).sort({
            createdAt: -1,
        });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length > 0 ? "Banners retrieved successfully" : "No banner found",
            data,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllBanners = getAllBanners;
const getBannerById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const doc = yield banner_model_1.Banner.findOne({
            _id: req.params.id,
            isDeleted: { $ne: true },
        });
        if (!doc)
            return next(new appError_1.appError("Banner not found", 404));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Banner retrieved successfully",
            data: doc,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getBannerById = getBannerById;
const updateBanner = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    try {
        const existing = yield banner_model_1.Banner.findOne({
            _id: req.params.id,
            isDeleted: { $ne: true },
        });
        if (!existing) {
            yield (0, cloudinary_helpers_1.deleteCloudinaryImage)((_a = req.file) === null || _a === void 0 ? void 0 : _a.path);
            return next(new appError_1.appError("Banner not found", 404));
        }
        const validated = banner_validation_1.bannerUpdateSchema.parse(buildPayload(req));
        // Only keep fields that were actually provided
        const $set = Object.fromEntries(Object.entries(validated).filter(([, v]) => v !== undefined));
        if (Object.keys($set).length === 0) {
            yield (0, cloudinary_helpers_1.deleteCloudinaryImage)((_b = req.file) === null || _b === void 0 ? void 0 : _b.path);
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield banner_model_1.Banner.findByIdAndUpdate(req.params.id, { $set }, { new: true, runValidators: true });
        if (!updated) {
            yield (0, cloudinary_helpers_1.deleteCloudinaryImage)((_c = req.file) === null || _c === void 0 ? void 0 : _c.path);
            return next(new appError_1.appError("Banner not found", 404));
        }
        // Delete the old image only after a successful DB update
        if (validated.img && validated.img !== existing.img) {
            yield (0, cloudinary_helpers_1.deleteCloudinaryImage)(existing.img);
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Banner updated successfully",
            data: updated,
        });
    }
    catch (error) {
        yield (0, cloudinary_helpers_1.deleteCloudinaryImage)((_d = req.file) === null || _d === void 0 ? void 0 : _d.path); // don't orphan the new upload
        next(error);
    }
});
exports.updateBanner = updateBanner;
const deleteBanner = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const doc = yield banner_model_1.Banner.findByIdAndDelete(req.params.id);
        if (!doc)
            return next(new appError_1.appError("Banner not found", 404));
        yield (0, cloudinary_helpers_1.deleteCloudinaryImage)(doc.img);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Banner deleted successfully",
            data: doc,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteBanner = deleteBanner;
