
import Customer from "../models/Customer";

interface CustomerData {
  name: string;
  email: string;
  phone?: string;
  notes?: string;
  company?: string;
  status?: "Active" | "Inactive";
}

export const createCustomerService = async (
  data: CustomerData,
  tenantId: string
) => {
  return await Customer.create({
    ...data,
    tenantId,
  });
};

export const getCustomersService = async (
  tenantId: string
) => {
  return await Customer.find({ tenantId });
};

export const updateCustomerService = async (
  id: string,
  data: Partial<CustomerData>,
  tenantId: string
) => {
  return await Customer.findOneAndUpdate(
    { _id: id, tenantId },
    { $set: data },
    { new: true, runValidators: true }
  );
};

export const deleteCustomerService = async (
  id: string,
  tenantId: string
) => {
  return await Customer.findOneAndDelete({
    _id: id,
    tenantId,
  });
};
