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
exports.deleteGalleryById = exports.updateGalleryById = exports.galleryById = exports.getAllGallery = exports.createGallery = void 0;
const gallery_model_1 = require("./gallery.model");
const appError_1 = require("../../errors/appError");
const gallery_validation_1 = require("./gallery.validation");
const cloudinary_1 = require("../../config/cloudinary");
const MEDIA_FIELDS = ["img", "video"];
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
// Uploaded file URLs, e.g. { img: "https://...", video: "https://..." }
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
const createGallery = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = gallery_validation_1.gallerySchema.parse(Object.assign(Object.assign({}, req.body), getUploads(req)));
        const gallery = yield gallery_model_1.Gallery.create(data);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Gallery item created successfully",
            data: gallery,
        });
    }
    catch (error) {
        yield cleanupUploads(req);
        next(error);
    }
});
exports.createGallery = createGallery;
const getAllGallery = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { status } = req.query;
        const filter = status === "active" || status === "inactive" ? { status } : {};
        const items = yield gallery_model_1.Gallery.find(filter).sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: items.length
                ? "Gallery retrieved successfully"
                : "No gallery item found",
            data: items,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllGallery = getAllGallery;
const galleryById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const gallery = yield gallery_model_1.Gallery.findById(req.params.id);
        if (!gallery)
            return next(new appError_1.appError("Gallery item not found", 404));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Gallery item retrieved successfully",
            data: gallery,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.galleryById = galleryById;
const updateGalleryById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const existing = yield gallery_model_1.Gallery.findById(req.params.id);
        if (!existing) {
            yield cleanupUploads(req);
            return next(new appError_1.appError("Gallery item not found", 404));
        }
        const uploads = getUploads(req);
        const data = gallery_validation_1.galleryUpdateSchema.parse(Object.assign(Object.assign({}, req.body), uploads));
        if (Object.keys(data).length === 0) {
            yield cleanupUploads(req);
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield gallery_model_1.Gallery.findByIdAndUpdate(req.params.id, { $set: data }, { new: true, runValidators: true });
        // Remove replaced media only after a successful DB update
        yield Promise.all(Object.keys(uploads).map((f) => deleteMedia(existing[f])));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Gallery item updated successfully",
            data: updated,
        });
    }
    catch (error) {
        yield cleanupUploads(req);
        next(error);
    }
});
exports.updateGalleryById = updateGalleryById;
const deleteGalleryById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const gallery = yield gallery_model_1.Gallery.findByIdAndDelete(req.params.id);
        if (!gallery)
            return next(new appError_1.appError("Gallery item not found", 404));
        yield Promise.all(MEDIA_FIELDS.map((f) => deleteMedia(gallery[f])));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Gallery item deleted successfully",
            data: gallery,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteGalleryById = deleteGalleryById;
