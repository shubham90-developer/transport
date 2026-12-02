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
exports.deleteHomeBannerById = exports.updateHomeBannerById = exports.homeBannerById = exports.getAllHomeBanner = exports.createHomeBanner = void 0;
const homeBanner_model_1 = require("./homeBanner.model");
const appError_1 = require("../../errors/appError");
const homeBanner_validation_1 = require("./homeBanner.validation");
const cloudinary_1 = require("../../config/cloudinary");
const MEDIA_FIELDS = ["bgImage", "bgVideo"];
// "https://res.cloudinary.com/x/video/upload/v123/folder/abc.mp4" -> "folder/abc"
const getPublicId = (url) => { var _a, _b; return (_b = (_a = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^./]+$/)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : null; };
const deleteMedia = (url) => __awaiter(void 0, void 0, void 0, function* () {
    if (!url)
        return;
    try {
        const publicId = getPublicId(url);
        if (publicId) {
            yield cloudinary_1.cloudinary.uploader.destroy(publicId, {
                resource_type: url.includes("/video/upload/") ? "video" : "image",
            });
        }
    }
    catch (err) {
        console.error("Cloudinary media deletion failed:", err);
    }
});
// Uploaded file URLs, e.g. { bgImage: "https://...", bgVideo: "https://..." }
const getUploads = (req) => {
    var _a, _b;
    const files = ((_a = req.files) !== null && _a !== void 0 ? _a : {});
    const uploads = {};
    for (const f of MEDIA_FIELDS) {
        if ((_b = files[f]) === null || _b === void 0 ? void 0 : _b[0])
            uploads[f] = files[f][0].path;
    }
    return uploads;
};
const cleanupUploads = (req) => Promise.all(Object.values(getUploads(req)).map(deleteMedia));
const createHomeBanner = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = homeBanner_validation_1.homeBannerSchema.parse(Object.assign(Object.assign({}, req.body), getUploads(req)));
        const homeBanner = yield homeBanner_model_1.HomeBanner.create(data);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Banner created successfully",
            data: homeBanner,
        });
    }
    catch (error) {
        yield cleanupUploads(req);
        next(error);
    }
});
exports.createHomeBanner = createHomeBanner;
const getAllHomeBanner = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { status } = req.query;
        const filter = status === "active" || status === "inactive" ? { status } : {};
        const banners = yield homeBanner_model_1.HomeBanner.find(filter).sort({
            order: 1,
            createdAt: -1,
        });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: banners.length
                ? "Banners retrieved successfully"
                : "No banner found",
            data: banners,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllHomeBanner = getAllHomeBanner;
const homeBannerById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const homeBanner = yield homeBanner_model_1.HomeBanner.findById(req.params.id);
        if (!homeBanner)
            return next(new appError_1.appError("Banner not found", 404));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Banner retrieved successfully",
            data: homeBanner,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.homeBannerById = homeBannerById;
const updateHomeBannerById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const existing = yield homeBanner_model_1.HomeBanner.findById(req.params.id);
        if (!existing) {
            yield cleanupUploads(req);
            return next(new appError_1.appError("Banner not found", 404));
        }
        const uploads = getUploads(req);
        const data = homeBanner_validation_1.homeBannerUpdateSchema.parse(Object.assign(Object.assign({}, req.body), uploads));
        if (Object.keys(data).length === 0) {
            yield cleanupUploads(req);
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield homeBanner_model_1.HomeBanner.findByIdAndUpdate(req.params.id, { $set: data }, { new: true, runValidators: true });
        // Remove replaced media only after a successful DB update
        yield Promise.all(Object.keys(uploads).map((f) => deleteMedia(existing[f])));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Banner updated successfully",
            data: updated,
        });
    }
    catch (error) {
        yield cleanupUploads(req);
        next(error);
    }
});
exports.updateHomeBannerById = updateHomeBannerById;
const deleteHomeBannerById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const homeBanner = yield homeBanner_model_1.HomeBanner.findByIdAndDelete(req.params.id);
        if (!homeBanner)
            return next(new appError_1.appError("Banner not found", 404));
        yield Promise.all(MEDIA_FIELDS.map((f) => deleteMedia(homeBanner[f])));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Banner deleted successfully",
            data: homeBanner,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteHomeBannerById = deleteHomeBannerById;
