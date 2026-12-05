import User from "../models/User";
import { Request, Response } from "express";
import { signupService } from "../services/auth.service";
import { loginService } from "../services/auth.service";
import { AuthRequest }
from "../middleware/auth.middleware";

export const signup = async (
  req: Request,
  res: Response
) => {
  try {
    const user = await signupService(
      req.body
    );

    res.status(201).json({
      success: true,
      data: user,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const login = async (
  req: Request,
  res: Response
) => {

  try {

    const { email, password }
      = req.body;

    const result =
      await loginService(
        email,
        password
      );

    res.status(200).json({
      success: true,
      data: result,
    });

  } catch (error: any) {

    res.status(400).json({
      success: false,
      message: error.message,
    });

  }

};

export const getProfile = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const user = await User.findById(
      req.user?.userId
    ).select("-passwordHash");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch profile",
    });
  }
};


export const ownerOnlyRoute = (
  req: AuthRequest,
  res: Response
) => {

  res.status(200).json({
    success: true,
    message:
      "Welcome Owner",
  });

};