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
exports.deleteClientById = exports.updateClientById = exports.clientById = exports.getAllClients = exports.createClient = void 0;
const clients_model_1 = require("./clients.model");
const appError_1 = require("../../errors/appError");
const clients_validation_1 = require("./clients.validation");
const cloudinary_1 = require("../../config/cloudinary");
// "https://res.cloudinary.com/x/image/upload/v123/folder/abc.png" -> "folder/abc"
const getPublicId = (url) => { var _a, _b; return (_b = (_a = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^./]+$/)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : null; };
const deleteLogo = (url) => __awaiter(void 0, void 0, void 0, function* () {
    if (!url)
        return;
    try {
        const publicId = getPublicId(url);
        if (publicId)
            yield cloudinary_1.cloudinary.uploader.destroy(publicId);
    }
    catch (err) {
        console.error("Cloudinary logo deletion failed:", err);
    }
});
// Uploaded file wins; otherwise keep a `logo` URL sent in the JSON body
const withLogo = (req) => (Object.assign(Object.assign({}, req.body), (req.file && { logo: req.file.path })));
const createClient = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const payload = withLogo(req);
        if (!payload.logo) {
            return next(new appError_1.appError("Logo is required", 400));
        }
        const data = clients_validation_1.clientsSchema.parse(payload);
        const client = yield clients_model_1.Clients.create(data);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Client created successfully",
            data: client,
        });
    }
    catch (error) {
        yield deleteLogo((_a = req.file) === null || _a === void 0 ? void 0 : _a.path); // only delete uploaded files
        next(error);
    }
});
exports.createClient = createClient;
const getAllClients = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { status } = req.query;
        const filter = status === "active" || status === "inactive" ? { status } : {};
        const clients = yield clients_model_1.Clients.find(filter).sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: clients.length
                ? "Clients retrieved successfully"
                : "No client found",
            data: clients,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllClients = getAllClients;
const clientById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const client = yield clients_model_1.Clients.findById(req.params.id);
        if (!client)
            return next(new appError_1.appError("Client not found", 404));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Client retrieved successfully",
            data: client,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.clientById = clientById;
const updateClientById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const existing = yield clients_model_1.Clients.findById(req.params.id);
        if (!existing) {
            yield deleteLogo((_a = req.file) === null || _a === void 0 ? void 0 : _a.path);
            return next(new appError_1.appError("Client not found", 404));
        }
        const data = clients_validation_1.clientsUpdateSchema.parse(withLogo(req));
        if (Object.keys(data).length === 0) {
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield clients_model_1.Clients.findByIdAndUpdate(req.params.id, { $set: data }, { new: true, runValidators: true });
        // Remove the old logo only after a successful DB update
        if (data.logo && data.logo !== existing.logo) {
            yield deleteLogo(existing.logo);
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Client updated successfully",
            data: updated,
        });
    }
    catch (error) {
        yield deleteLogo((_b = req.file) === null || _b === void 0 ? void 0 : _b.path);
        next(error);
    }
});
exports.updateClientById = updateClientById;
const deleteClientById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const client = yield clients_model_1.Clients.findByIdAndDelete(req.params.id);
        if (!client)
            return next(new appError_1.appError("Client not found", 404));
        yield deleteLogo(client.logo);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Client deleted successfully",
            data: client,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteClientById = deleteClientById;
