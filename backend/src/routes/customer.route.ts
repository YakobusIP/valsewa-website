import { Router } from "express";
import { CustomerService } from "../services/customer.service";
import { CustomerController } from "../controllers/customer.controller";
import { SettingService } from "../services/setting.service";
import { authMiddleware } from "../middleware/auth.middleware";
import { customerMiddleware } from "../middleware/customer.middleware";
import { schedulerMiddleware } from "../middleware/scheduler.middleware";

class CustomerRouter {
  public router: Router;
  private customerService: CustomerService;
  private customerController: CustomerController;

  constructor() {
    this.router = Router();
    const settingService = new SettingService();
    this.customerService = new CustomerService(settingService);
    this.customerController = new CustomerController(this.customerService);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(
      "/",
      authMiddleware,
      this.customerController.getAllCustomers
    );

    this.router.put(
      "/:id/password",
      authMiddleware,
      this.customerController.updatePassword
    );
    this.router.patch(
      "/:id/username",
      authMiddleware,
      this.customerController.updateUsername
    );

    this.router.post(
      "/",
      authMiddleware,
      this.customerController.createCustomer
    );
    this.router.patch(
      "/:id/active-status",
      authMiddleware,
      this.customerController.toggleActiveStatus
    );
    this.router.post(
      "/check-password-expiration",
      schedulerMiddleware,
      this.customerController.checkPasswordExpiration
    );
    this.router.get(
      "/me/streak",
      customerMiddleware,
      this.customerController.getMyStreak
    );
  }
}

export default new CustomerRouter().router;
