"use client";

import { useState, useTransition } from "react";
import { updateTheme, createTheme, getSignedURL } from "@business-logic/domainActions";

const FONTS = ["Inter", "Roboto", "Open Sans", "Lato", "Montserrat", "Comic Sans MS"];

export default function ThemeEditor({ activeTheme }: { activeTheme: any }) {
    const [properties, setProperties] = useState(
        activeTheme?.properties ? JSON.parse(activeTheme.properties) : {
            logoUrl: "",
            fontFamily: "Inter",
            primaryColor: "#000000",
            secondaryColor: "#ffffff"
        }
    );
    const [isPending, startTransition] = useTransition();

    const handleSave = () => {
        startTransition(async () => {
            const propsString = JSON.stringify(properties);
            if (activeTheme) {
                await updateTheme(activeTheme.id, activeTheme.name, propsString);
            } else {
                await createTheme("Default Theme", propsString);
            }
            // Reload iframe to reflect changes
            const iframe = document.getElementById("preview-frame") as HTMLIFrameElement;
            if (iframe) iframe.contentWindow?.location.reload();
        });
    };

    const computeSHA256 = async (file: File) => {
        const buffer = await file.arrayBuffer();
        const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
    };

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            const checksum = await computeSHA256(file);
            const signedURLResult = await getSignedURL({
                fileType: file.type,
                fileSize: file.size,
                checksum,
                name: file.name,
                type: "theme-logo",
                width: 0, // Optional for logo
                height: 0,
            });

            if (signedURLResult.type === 'failure') {
                alert("Upload failed: " + signedURLResult.failure);
                return;
            }

            const { url } = signedURLResult.success;

            // Upload to S3
            await fetch(url, {
                method: 'PUT',
                headers: { 'Content-Type': file.type },
                body: file,
            });

            const cleanUrl = url.split('?')[0];
            setProperties({ ...properties, logoUrl: cleanUrl });

        } catch (error) {
            console.error("Logo upload failed", error);
            alert("Logo upload failed");
        }
    };

    return (
        <div className="flex h-full">
            {/* Editor Sidebar */}
            <div className="w-1/3 bg-white border-r border-gray-200 p-6 overflow-y-auto">
                <h2 className="text-2xl font-bold mb-6">Theme Editor</h2>

                {/* Logo */}
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Logo</label>
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                    {properties.logoUrl && (
                        <div className="mt-4 border p-2 rounded">
                            <img src={properties.logoUrl} alt="Logo Preview" className="h-12 object-contain mx-auto" />
                        </div>
                    )}
                </div>

                {/* Font */}
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Font Family</label>
                    <select
                        value={properties.fontFamily}
                        onChange={e => setProperties({ ...properties, fontFamily: e.target.value })}
                        className="w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        {FONTS.map(f => <option key={f} value={f}>{f}</option>)}
                    </select>
                </div>

                {/* Colors */}
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Primary Color</label>
                    <div className="flex items-center space-x-2">
                        <input
                            type="color"
                            value={properties.primaryColor}
                            onChange={e => setProperties({ ...properties, primaryColor: e.target.value })}
                            className="h-10 w-20 p-1 rounded border border-gray-300"
                        />
                        <span className="text-sm text-gray-500">{properties.primaryColor}</span>
                    </div>
                </div>

                <div className="mb-8">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Secondary Color</label>
                    <div className="flex items-center space-x-2">
                        <input
                            type="color"
                            value={properties.secondaryColor}
                            onChange={e => setProperties({ ...properties, secondaryColor: e.target.value })}
                            className="h-10 w-20 p-1 rounded border border-gray-300"
                        />
                        <span className="text-sm text-gray-500">{properties.secondaryColor}</span>
                    </div>
                </div>

                <button
                    onClick={handleSave}
                    disabled={isPending}
                    className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition disabled:opacity-50"
                >
                    {isPending ? "Saving..." : "Save Changes"}
                </button>
            </div>

            {/* Preview */}
            <div className="flex-1 bg-gray-100 p-8 flex flex-col">
                <h3 className="text-lg font-semibold text-gray-500 mb-2">Live Preview</h3>
                <div className="bg-white shadow-2xl rounded-lg overflow-hidden flex-1 border border-gray-300 relative">
                    <iframe
                        id="preview-frame"
                        src="/"
                        className="w-full h-full border-0"
                        title="Preview"
                    />
                </div>
            </div>
        </div>
    );
}
