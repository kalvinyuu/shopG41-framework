import { getThemes } from "@business-logic/domainActions";
import ThemeEditor from "./ThemeEditor";

export default async function ThemePage() {
    const themes = await getThemes();
    const activeTheme = themes.find((t) => t.isActive) || null;

    return (
        <div className="h-[calc(100vh-64px)] overflow-hidden">
            <ThemeEditor activeTheme={activeTheme} />
        </div>
    );
}
