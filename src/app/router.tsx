import {
  Outlet,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
  useRouterState,
} from "@tanstack/react-router";
import AppLayout from "@/app/layouts/AppLayout";
import AuthLayout from "@/app/layouts/AuthLayout";
import NotFoundPage from "@/app/pages/NotFoundPage";
import LoginPage from "@/features/auth/pages/LoginPage";
import RegisterPage from "@/features/auth/pages/RegisterPage";
import HomePage from "@/features/dashboard/pages/HomePage";
import InboxPage from "@/features/inbox/pages/InboxPage";
import ProjectBoardPage from "@/features/projects/pages/ProjectBoardPage";
import SearchPage from "@/features/search/pages/SearchPage";
import SettingsPage from "@/features/settings/pages/SettingsPage";
import MyTasksPage from "@/features/tasks/pages/MyTasksPage";
import TaskPage from "@/features/tasks/pages/TaskPage";
import { authToken } from "@/lib/api-client";

const rootRoute = createRootRoute({
  component: () => <Outlet />,
  notFoundComponent: NotFoundPage,
});

const protectedLayoutRoute = createRoute({
  id: "app",
  getParentRoute: () => rootRoute,
  beforeLoad: () => {
    if (!authToken.get()) throw redirect({ to: "/login" });
  },
  component: () => (
    <AppLayout>
      <Outlet />
    </AppLayout>
  ),
});

const authLayoutRoute = createRoute({
  id: "auth",
  getParentRoute: () => rootRoute,
  component: AuthRouteLayout,
});

function AuthRouteLayout() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const register = pathname === "/register";
  return (
    <AuthLayout
      title={register ? "Create your account" : "Welcome back"}
      subtitle={
        register
          ? "Start organizing work with Taska."
          : "Sign in to continue to your workspace."
      }
    >
      <Outlet />
    </AuthLayout>
  );
}

const homeRoute = createRoute({
  path: "/",
  getParentRoute: () => protectedLayoutRoute,
  component: HomePage,
});
const myTasksRoute = createRoute({
  path: "/my-tasks",
  getParentRoute: () => protectedLayoutRoute,
  component: MyTasksPage,
});
const inboxRoute = createRoute({
  path: "/inbox",
  getParentRoute: () => protectedLayoutRoute,
  component: InboxPage,
});
const searchRoute = createRoute({
  path: "/search",
  getParentRoute: () => protectedLayoutRoute,
  component: SearchPage,
});
const settingsRoute = createRoute({
  path: "/settings",
  getParentRoute: () => protectedLayoutRoute,
  component: SettingsPage,
});
const projectBoardRoute = createRoute({
  path: "/projects/$id/board",
  getParentRoute: () => protectedLayoutRoute,
  component: ProjectBoardPage,
});
const taskRoute = createRoute({
  path: "/tasks/$id",
  getParentRoute: () => protectedLayoutRoute,
  component: TaskPage,
});
const loginRoute = createRoute({
  path: "/login",
  getParentRoute: () => authLayoutRoute,
  component: LoginPage,
});
const registerRoute = createRoute({
  path: "/register",
  getParentRoute: () => authLayoutRoute,
  component: RegisterPage,
});

const routeTree = rootRoute.addChildren([
  authLayoutRoute.addChildren([loginRoute, registerRoute]),
  protectedLayoutRoute.addChildren([
    homeRoute,
    myTasksRoute,
    inboxRoute,
    searchRoute,
    settingsRoute,
    projectBoardRoute,
    taskRoute,
  ]),
]);

export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  scrollRestoration: true,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
