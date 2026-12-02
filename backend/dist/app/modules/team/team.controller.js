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
exports.deleteTeam = exports.updateTeam = exports.getTeamById = exports.getAllTeam = exports.createTeam = void 0;
const appError_1 = require("../../errors/appError");
const cloudinary_1 = require("../../config/cloudinary");
const team_validation_1 = require("./team.validation");
const team_model_1 = require("./team.model");
const getPublicIdFromUrl = (url) => {
    const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^./]+$/);
    return match ? match[1] : null;
};
const deleteCloudinaryImage = (url) => __awaiter(void 0, void 0, void 0, function* () {
    if (!url)
        return;
    try {
        const publicId = getPublicIdFromUrl(url);
        if (publicId) {
            yield cloudinary_1.cloudinary.uploader.destroy(publicId, { resource_type: "image" });
        }
    }
    catch (err) {
        console.error("Cloudinary image deletion failed:", err);
    }
});
// Uploaded file wins; otherwise accept an `image` URL sent in the JSON body
const getImage = (req) => { var _a, _b, _c; return (_b = (_a = req.file) === null || _a === void 0 ? void 0 : _a.path) !== null && _b !== void 0 ? _b : (_c = req.body) === null || _c === void 0 ? void 0 : _c.image; };
const createTeam = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const image = getImage(req);
        if (!image) {
            return next(new appError_1.appError("Image is required", 400));
        }
        const { name, designation, status } = req.body;
        const validateData = team_validation_1.teamSchema.parse({
            name,
            designation,
            status,
            image,
        });
        const created = yield team_model_1.Team.create(validateData);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Team member created successfully",
            data: created,
        });
    }
    catch (error) {
        yield deleteCloudinaryImage((_a = req.file) === null || _a === void 0 ? void 0 : _a.path); // only delete uploaded files
        next(error);
    }
});
exports.createTeam = createTeam;
const getAllTeam = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { status } = req.query;
        const filter = { isDeleted: { $ne: true } };
        if (status === "active" || status === "inactive")
            filter.status = status;
        const data = yield team_model_1.Team.find(filter).sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length > 0
                ? "Team members retrieved successfully"
                : "No team member found",
            data,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllTeam = getAllTeam;
const getTeamById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const doc = yield team_model_1.Team.findOne({
            _id: req.params.id,
            isDeleted: { $ne: true },
        });
        if (!doc) {
            return next(new appError_1.appError("Team member not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Team member retrieved successfully",
            data: doc,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getTeamById = getTeamById;
const updateTeam = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    try {
        const existing = yield team_model_1.Team.findOne({
            _id: req.params.id,
            isDeleted: { $ne: true },
        });
        if (!existing) {
            yield deleteCloudinaryImage((_a = req.file) === null || _a === void 0 ? void 0 : _a.path);
            return next(new appError_1.appError("Team member not found", 404));
        }
        const { name, designation, status } = req.body;
        const validated = team_validation_1.teamUpdateSchema.parse({
            name,
            designation,
            status,
            image: getImage(req),
        });
        // Only keep fields that were actually provided
        const $set = Object.fromEntries(Object.entries(validated).filter(([, v]) => v !== undefined));
        if (Object.keys($set).length === 0) {
            yield deleteCloudinaryImage((_b = req.file) === null || _b === void 0 ? void 0 : _b.path);
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield team_model_1.Team.findByIdAndUpdate(req.params.id, { $set }, { new: true, runValidators: true });
        if (!updated) {
            yield deleteCloudinaryImage((_c = req.file) === null || _c === void 0 ? void 0 : _c.path);
            return next(new appError_1.appError("Team member not found", 404));
        }
        // Delete the old image only after a successful DB update
        if (validated.image && validated.image !== existing.image) {
            yield deleteCloudinaryImage(existing.image);
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Team member updated successfully",
            data: updated,
        });
    }
    catch (error) {
        yield deleteCloudinaryImage((_d = req.file) === null || _d === void 0 ? void 0 : _d.path); // don't orphan the new upload
        next(error);
    }
});
exports.updateTeam = updateTeam;
const deleteTeam = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const doc = yield team_model_1.Team.findByIdAndDelete(req.params.id);
        if (!doc) {
            return next(new appError_1.appError("Team member not found", 404));
        }
        yield deleteCloudinaryImage(doc.image);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Team member deleted successfully",
            data: doc,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteTeam = deleteTeam;
