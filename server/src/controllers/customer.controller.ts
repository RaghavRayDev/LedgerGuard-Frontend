
import { Response } from "express";
import mongoose from "mongoose";

import { AuthRequest } from "../middleware/auth.middleware";

import {
  createCustomerService,
  getCustomersService,
  updateCustomerService,
  deleteCustomerService,
} from "../services/customer.service";

// CREATE CUSTOMER
export const createCustomer = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const {
      name,
      email,
      phone,
      notes,
      company,
      status,
    } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Encrypted name and email are required.",
      });
    }

    const customer = await createCustomerService(
      { name, email, phone, notes, company, status },
      req.user.tenantId
    );

    return res.status(201).json({
      success: true,
      data: customer,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL CUSTOMERS
export const getCustomers = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const customers = await getCustomersService(
      req.user.tenantId
    );

    return res.status(200).json({
      success: true,
      data: customers,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE CUSTOMER
export const updateCustomer = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const customerId = req.params.id;

    if (
      typeof customerId !== "string" ||
      !mongoose.isValidObjectId(customerId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID.",
      });
    }

    const {
      name,
      email,
      phone,
      notes,
      company,
      status,
    } = req.body;

    const customer = await updateCustomerService(
      customerId,
      { name, email, phone, notes, company, status },
      req.user.tenantId
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE CUSTOMER
export const deleteCustomer = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const customerId = req.params.id;

    if (
      typeof customerId !== "string" ||
      !mongoose.isValidObjectId(customerId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID.",
      });
    }

    const customer = await deleteCustomerService(
      customerId,
      req.user.tenantId
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Customer deleted successfully.",
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
