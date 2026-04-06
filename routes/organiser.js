import { Router } from "express";
import { requireOrganiser } from "../middlewares/auth.js";
import {
  organiserDashboard,
  newCoursePage,
  createCourse,
  manageCoursesPage,
  deleteCourse,
  newSessionPage,
  createSession,
  manageSessionsPage,
  editSessionPage,
  updateSession,
  deleteSession,
  participantsPage,
  manageUsersPage,
  promoteUser,
  demoteUser,
  deleteUser,
  sessionCoursesPage,
 participantCoursesPage,
} from "../controllers/organiserController.js";

const router = Router();

router.get("/organiser", requireOrganiser, organiserDashboard);
router.get("/organiser/courses/new", requireOrganiser, newCoursePage);
router.post("/organiser/courses/new", requireOrganiser, createCourse);
router.get("/organiser/courses", requireOrganiser, manageCoursesPage);
router.post("/organiser/courses/:id/delete", requireOrganiser, deleteCourse);
router.get("/organiser/courses/:id/sessions/new", requireOrganiser, newSessionPage);
router.post("/organiser/courses/:id/sessions/new", requireOrganiser, createSession);
router.get("/organiser/courses/:id/sessions", requireOrganiser, manageSessionsPage);
router.get("/organiser/sessions/:sessionId/edit", requireOrganiser, editSessionPage);
router.post("/organiser/sessions/:sessionId/edit", requireOrganiser, updateSession);
router.post("/organiser/sessions/:sessionId/delete", requireOrganiser, deleteSession);
router.get("/organiser/sessions/:sessionId/participants",requireOrganiser,participantsPage);
router.get("/organiser/users", requireOrganiser, manageUsersPage);
router.post("/organiser/users/:id/promote", requireOrganiser, promoteUser);
router.post("/organiser/users/:id/demote", requireOrganiser, demoteUser);
router.post("/organiser/users/:id/delete", requireOrganiser, deleteUser);
router.get("/organiser/sessions", requireOrganiser, sessionCoursesPage);
router.get("/organiser/participants", requireOrganiser, participantCoursesPage);

export default router;