import { AppPermissions, type AppPermission } from "@/app/lib/auth/permissions";
import { READINESS_READ_PERMISSIONS } from "@/app/lib/readiness/permissions";
import type { GlobalSearchPermission } from "@/app/lib/data/search/global-search";

export type IconName =
  | "IconDashboard"
  | "IconListDetails"
  | "IconUsers"
  | "IconFolder"
  | "IconClipboardList"
  | "IconFileAi"
  | "IconSettings"
  | "IconReport"
  | "IconFileWord"
  | "IconCirclePlus"
  | "IconFolder"
  | "IconChartBar"
  | "IconDashboard"
  | "IconListDetails"
  | "IconUsers"
  | "IconUsersGroup"
  | "IconHeartHandshake"
  | "IconFileText"
  | "IconChecks"
  | "IconCheckbox"
  | "IconBuildingStore"
  | "IconLayoutBoard"
  | "IconHomeHeart"
  | "IconClipboardHeart"
  | "IconDog"
  | "IconClipboardCheck"
  | "IconDoorEnter"
  | "IconFirstAidKit"
  | "IconHelp"

export interface NavItem {
  title: string;
  url: string;
  icon: IconName;
  /**
   * Single required permission. Use one of `permission`, `anyPermissions`
   * and `allPermissions`; if several are set, `anyPermissions` wins, then
   * `allPermissions` (see `navItemAllowed`).
   */
  permission?: AppPermission;
  /**
   * Show the entry when the user holds ANY of these. Added for Settings, which
   * is reachable by several disjoint permissions (each settings card gates
   * itself); a single `permission` can't express "role-manager OR ai-activity
   * reader OR …". Most other entries use the single `permission` form.
   */
  anyPermissions?: readonly AppPermission[];
  /**
   * Show the entry only when the user holds EVERY one of these. Added for the
   * Readiness Board, whose page needs all four readiness reads. Ignored if
   * `anyPermissions` is set.
   */
  allPermissions?: readonly AppPermission[];
  isActive?: boolean;
  items?: Array<{
    title: string;
    url: string;
    permission?: AppPermission;
  }>;
}

/**
 * Every permission that unlocks at least one card on the Settings page. The
 * single source of truth for "can this user reach Settings at all" — used both
 * by the sidebar entry below (`anyPermissions`) and by the page's own top-level
 * gate (`app/dashboard/settings/page.tsx`), so the two can't drift.
 *
 * Keep in sync with `settingsCards` on the settings page: adding a card with a
 * new permission means adding it here too, or staff granted only that
 * permission would reach the page with no way to navigate to it.
 */
export const SETTINGS_PERMISSIONS: readonly AppPermission[] = [
  AppPermissions.MANAGE_ROLES,
  AppPermissions.MANAGE_CHARACTERISTICS_CATALOG,
  AppPermissions.MEDICAL_SETTINGS_MANAGE,
  AppPermissions.MANAGE_ANIMAL_TAXONOMY,
  AppPermissions.MANAGE_LOCATIONS,
  AppPermissions.SHELTER_DETAILS_MANAGE,
  AppPermissions.AI_ACTIVITY_READ,
  AppPermissions.AI_ASSISTANT_MANAGE,
] as const;

/**
 * Every permission that unlocks a global-search group. Mirrors
 * `GLOBAL_SEARCH_GROUP_PERMISSIONS` — `satisfies` keeps a permission the search
 * doesn't actually use out of the list, so the sidebar can't offer the palette
 * to someone it would return nothing for. The server still decides which groups
 * a caller really gets; this only decides whether the ⌘K entry points exist.
 */
export const SEARCH_PERMISSIONS = [
  AppPermissions.ANIMAL_INFO_READ,
  AppPermissions.PERSONS_READ,
  AppPermissions.PARTNERS_READ,
  AppPermissions.APPLICATIONS_READ,
  AppPermissions.FOSTERS_READ,
] as const satisfies readonly GlobalSearchPermission[];

/**
 * Every permission that shows at least one staff guide in `docs/guides/`: a
 * reader sees a guide when they hold any of its `permissions`. Gates the Help
 * sidebar entry (`anyPermissions`) and so the palette's Help page.
 *
 * A unit test (`app/lib/guides/help-permissions.test.ts`) fails when this
 * differs from the union of every guide's `permissions`, so a guide written
 * for a new permission can't be left with no way to reach it.
 */
export const HELP_PERMISSIONS: readonly AppPermission[] = [
  AppPermissions.MEDICAL_READ,
  AppPermissions.MEDICAL_ADMINISTER,
  AppPermissions.MEDICAL_MANAGE,
  AppPermissions.MY_FOSTER_ANIMALS_CARE,
  AppPermissions.OUTCOMES_READ,
  AppPermissions.OUTCOMES_MANAGE,
  AppPermissions.OUTCOMES_REVERSE,
  AppPermissions.MEDICAL_SETTINGS_MANAGE,
  AppPermissions.MANAGE_CHARACTERISTICS_CATALOG,
  AppPermissions.MANAGE_ANIMAL_TAXONOMY,
  AppPermissions.MANAGE_LOCATIONS,
  AppPermissions.SHELTER_DETAILS_MANAGE,
  AppPermissions.AI_ACTIVITY_READ,
  AppPermissions.AI_ASSISTANT_MANAGE,
  AppPermissions.ANIMAL_TASK_MANAGE,
  AppPermissions.INTAKE_READ,
  AppPermissions.INTAKE_MANAGE,
  AppPermissions.ANIMAL_INFO_READ,
  AppPermissions.ANIMAL_INFO_MANAGE,
  AppPermissions.ANIMAL_ASSESSMENT_READ,
  AppPermissions.ANIMAL_PHOTO_MANAGE,
  AppPermissions.ANIMAL_VITALS_MANAGE,
  AppPermissions.ANIMAL_CHARACTERISTICS_MANAGE,
  AppPermissions.ANIMAL_ASSESSMENT_MANAGE,
  AppPermissions.ANIMAL_NOTE_MANAGE,
  AppPermissions.ANIMAL_ACTIVITY_READ,
  AppPermissions.ANIMAL_JOURNEY_READ,
  AppPermissions.APPLICATIONS_READ,
  AppPermissions.APPLICATIONS_MANAGE_STATUS,
  AppPermissions.PERSONS_READ,
  AppPermissions.PERSONS_MANAGE,
  AppPermissions.PERSON_ACCOUNT_UNLINK,
  AppPermissions.PARTNERS_READ,
  AppPermissions.PARTNERS_MANAGE,
  AppPermissions.MY_PROFILE_UPDATE,
  AppPermissions.MY_APPLICATIONS_READ,
  AppPermissions.MY_APPLICATIONS_MANAGE,
  AppPermissions.FOSTERS_READ,
  AppPermissions.FOSTERS_MANAGE,
  AppPermissions.MY_FOSTER_APPLICATION_MANAGE,
  AppPermissions.MY_FOSTER_ANIMALS_READ,
  AppPermissions.ANIMAL_READ_ANALYTICS,
  AppPermissions.REPORTS_READ,
] as const;

export interface NavDocument {
  name: string;
  url: string;
  icon: IconName;
  permission?: AppPermission;
}

// Main navigation items
export const navMainItems: readonly NavItem[] = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: "IconDashboard",
    permission: AppPermissions.ANIMAL_READ_ANALYTICS,
  },
  {
    title: "Animals",
    url: "/dashboard/animals",
    icon: "IconListDetails",
    permission: AppPermissions.ANIMAL_INFO_READ,
  },
  {
    title: "Readiness Board",
    url: "/dashboard/readiness",
    icon: "IconClipboardCheck",
    allPermissions: READINESS_READ_PERMISSIONS,
  },
  {
    title: "People Directory",
    url: "/dashboard/people-directory",
    icon: "IconUsersGroup",
    permission: AppPermissions.PERSONS_READ,
  },
  {
    title: "Partner Directory",
    url: "/dashboard/partners-directory",
    icon: "IconBuildingStore",
    permission: AppPermissions.PARTNERS_READ,
  },
  {
    title: "My Adoption Applications",
    url: "/dashboard/my-adoption-applications",
    icon: "IconFileText",
    permission: AppPermissions.MY_APPLICATIONS_READ,
  },
  {
    title: "My Foster Application",
    url: "/dashboard/my-foster-application",
    icon: "IconClipboardHeart",
    permission: AppPermissions.MY_FOSTER_APPLICATION_MANAGE,
  },
  {
    title: "My Foster Animals",
    url: "/dashboard/my-foster-animals",
    icon: "IconDog",
    permission: AppPermissions.MY_FOSTER_ANIMALS_READ,
  },
  {
    title: "Adoption Applications",
    url: "/dashboard/adoption-applications",
    icon: "IconHeartHandshake",
    permission: AppPermissions.APPLICATIONS_READ,
  },
  {
    title: "Fosters",
    url: "/dashboard/fosters",
    icon: "IconHomeHeart",
    permission: AppPermissions.FOSTERS_READ,
  },
  {
    title: "Foster Applications",
    url: "/dashboard/foster-applications",
    icon: "IconClipboardList",
    permission: AppPermissions.FOSTERS_READ,
  },
  {
    title: "Intakes",
    url: "/dashboard/intakes",
    icon: "IconDoorEnter",
    permission: AppPermissions.INTAKE_READ,
  },
  {
    title: "Outcomes",
    url: "/dashboard/outcomes",
    icon: "IconChecks",
    permission: AppPermissions.OUTCOMES_READ,
  },
  {
    title: "Reports",
    url: "/dashboard/reports",
    icon: "IconReport",
    permission: AppPermissions.REPORTS_READ,
  },
  {
    title: "Medical",
    url: "/dashboard/medical",
    icon: "IconFirstAidKit",
    permission: AppPermissions.MEDICAL_READ,
    items: [
      {
        title: "Due",
        url: "/dashboard/medical/due",
        permission: AppPermissions.MEDICAL_READ,
      },
      {
        title: "Dose sheet",
        url: "/dashboard/medical/doses",
        permission: AppPermissions.MEDICAL_READ,
      },
      {
        title: "Batch entry",
        url: "/dashboard/medical/batch",
        permission: AppPermissions.MEDICAL_MANAGE,
      },
    ],
  },
  {
    title: "Animal Tasks",
    url: "/dashboard/animal-tasks",
    icon: "IconCheckbox",
    permission: AppPermissions.ANIMAL_TASK_READ,
  },
  {
    title: "Housing Board",
    url: "/dashboard/locations",
    icon: "IconLayoutBoard",
    permission: AppPermissions.ANIMAL_INFO_READ,
  },
] as const;

export const aiAssistantItem = {
  title: "AI Assistant",
  url: "/dashboard/ai-chat",
  permission: AppPermissions.AI_CHAT_USE,
} as const;

// Secondary navigation items
export const navSecondaryItems: readonly NavItem[] = [
  {
    title: "Settings",
    url: "/dashboard/settings",
    icon: "IconSettings",
    anyPermissions: SETTINGS_PERMISSIONS,
  },
  {
    title: "Help",
    url: "/dashboard/help",
    icon: "IconHelp",
    anyPermissions: HELP_PERMISSIONS,
  },
] as const;

// Documents/Quick actions
export const documentItems: readonly NavDocument[] = [] as const;