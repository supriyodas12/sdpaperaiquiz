import { Router, type IRouter } from "express";
import ocrRouter from "./ocr";
import quizRouter from "./quiz";

const router: IRouter = Router();

router.use(ocrRouter);
router.use(quizRouter);

export default router;
