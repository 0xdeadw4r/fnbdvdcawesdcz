"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Copy, Terminal, Key, Shield, AlertCircle, Loader2, Trash2, Plus, Play, Info, List, Server } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

// --- Types ---
interface ServicePkg { id: string; display: string; price: number; days: number; }
interface Service { key: string; name: string; packages: ServicePkg[]; supportedTypes: string[]; }
interface ApiLog { type: 'req' | 'res' | 'err'; content: any; timestamp: string; }

// --- Content Component ---
function ApiDocsContent() {
    const searchParams = useSearchParams();
    const [baseUrl, setBaseUrl] = useState("");
    const [services, setServices] = useState<Service[]>([]);
    const [selectedService, setSelectedService] = useState<Service | null>(null);
    const [loading, setLoading] = useState(true);
    const [codeLang, setCodeLang] = useState<'curl' | 'python' | 'node' | 'php'>('curl');

    // Playground Stats
    const [apiKey, setApiKey] = useState("");
    const [testTab, setTestTab] = useState("create");
    const [logs, setLogs] = useState<ApiLog[]>([]);

    // Forms
    const [createPackage, setCreatePackage] = useState("");
    const [createType, setCreateType] = useState("userpass");
    const [customUser, setCustomUser] = useState("");
    const [deleteIdentifier, setDeleteIdentifier] = useState("");

    useEffect(() => {
        setBaseUrl(`https://.p9thcorps.store/api/external/v1`);
        fetch("/api/services/public")
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    // Sort: Services with packages first, then by name
                    const sorted = data.services.sort((a: Service, b: Service) => {
                        const aHas = a.packages?.length > 0 ? 1 : 0;
                        const bHas = b.packages?.length > 0 ? 1 : 0;
                        if (aHas !== bHas) return bHas - aHas; // Has packages first
                        return a.name.localeCompare(b.name);
                    });

                    setServices(sorted);
                    const initial = searchParams.get("product");
                    const found = sorted.find((s: Service) => s.key === initial) || sorted[0];
                    setSelectedService(found);
                    if (found?.packages?.length > 0) setCreatePackage(found.packages[0].id);
                }
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    // Logging Helper
    const addLog = (type: 'req' | 'res' | 'err', content: any) => {
        setLogs(prev => [{ type, content, timestamp: new Date().toLocaleTimeString() }, ...prev]);
    };

    // Auto-detect service from API Key
    const syncServiceFromKey = async () => {
        if (!apiKey) return;
        setLoading(true);
        try {
            const res = await fetch(`${baseUrl}/info`, { headers: { 'X-API-Key': apiKey } });
            const data = await res.json();
            if (data.success && data.data?.productKey) {
                const matched = services.find(s => s.key === data.data.productKey);
                if (matched) {
                    setSelectedService(matched);
                    setCreatePackage(matched.packages[0]?.id || "");
                    addLog('res', { message: `Context switched to ${matched.name}`, data: data.data });
                }
            } else {
                addLog('err', { message: 'Could not identify service from key', details: data });
            }
        } catch (e) {
            // silent fail or log
        } finally {
            setLoading(false);
        }
    };

    // --- Actions ---
    const handleAction = async (endpoint: string, method: string, body?: any) => {
        if (!apiKey) return alert("Please enter an API Key first");
        addLog('req', { endpoint, method, body });
        try {
            const res = await fetch(`/api/external/v1${endpoint}`, {
                method,
                headers: { 'Content-Type': 'application/json', 'X-API-Key': apiKey },
                body: body ? JSON.stringify(body) : undefined
            });
            const data = await res.json();
            addLog(res.ok ? 'res' : 'err', data);
        } catch (e: any) { addLog('err', e.message); }
    };

    // Helpers
    // --- Multi-Language Code Generation ---
    const getSnippets = (endpoint: string, method: string, bodyObj?: any) => {
        const key = apiKey || "YOUR_API_KEY";
        const url = `${baseUrl}${endpoint}`;

        // Curl
        let curl = `curl -X ${method} "${url}" \\\n  -H "X-API-Key: ${key}"`;
        if (bodyObj) curl += ` \\\n  -H "Content-Type: application/json" \\\n  -d '${JSON.stringify(bodyObj)}'`;

        // Python
        let python = `import requests\n\nurl = "${url}"\nheaders = {\n    "X-API-Key": "${key}"`;
        if (bodyObj) python += `,\n    "Content-Type": "application/json"`;
        python += `\n}\n`;
        if (bodyObj) python += `payload = ${JSON.stringify(bodyObj, null, 4)}\n\nresponse = requests.${method.toLowerCase()}(url, headers=headers, json=payload)`;
        else python += `\nresponse = requests.${method.toLowerCase()}(url, headers=headers)`;
        python += `\nprint(response.json())`;

        // Node
        let node = `const axios = require('axios');\n\nconst url = "${url}";\nconst headers = { "X-API-Key": "${key}" };\n`;
        if (bodyObj) node += `const body = ${JSON.stringify(bodyObj, null, 2)};\n\n`;
        node += `try {\n    const response = await axios.${method.toLowerCase()}(url`;
        if (bodyObj) node += `, body, { headers }`;
        else node += `, { headers }`;
        node += `);\n    console.log(response.data);\n} catch (e) {\n    console.error(e.response.data);\n}`;

        // PHP
        let php = `<?php\n$ch = curl_init();\ncurl_setopt($ch, CURLOPT_URL, "${url}");\ncurl_setopt($ch, CURLOPT_RETURNTRANSFER, true);\ncurl_setopt($ch, CURLOPT_CUSTOMREQUEST, "${method}");\ncurl_setopt($ch, CURLOPT_HTTPHEADER, [\n    "X-API-Key: ${key}"`;
        if (bodyObj) php += `,\n    "Content-Type: application/json"`;
        php += `\n]);\n`;
        if (bodyObj) php += `curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode(${JSON.stringify(bodyObj)}));\n`;
        php += `$response = curl_exec($ch);\ncurl_close($ch);\necho $response;\n?>`;

        return { curl, python, node, php };
    };

    // Render Code Component
    const renderCode = (content: string | { curl: string, python: string, node: string, php: string }) => {
        const isSnippet = typeof content !== 'string';
        const codeToShow = isSnippet ? content[codeLang] : content;

        return (
            <div className="rounded-md border border-zinc-800 bg-zinc-950 overflow-hidden">
                {isSnippet && (
                    <div className="flex bg-zinc-900 border-b border-zinc-800 px-2 overflow-x-auto">
                        {[
                            { id: 'curl', label: 'Curl' },
                            { id: 'python', label: 'Python' },
                            { id: 'node', label: 'Node.js' },
                            { id: 'php', label: 'PHP' }
                        ].map(lang => (
                            <button
                                key={lang.id}
                                onClick={() => setCodeLang(lang.id as any)}
                                className={`px-4 py-2 text-xs font-medium transition-colors ${codeLang === lang.id ? 'text-primary border-b-2 border-primary' : 'text-zinc-400 hover:text-zinc-200'}`}
                            >
                                {lang.label}
                            </button>
                        ))}
                    </div>
                )}
                <div className="relative group p-4 overflow-x-auto">
                    <pre className="text-zinc-50 font-mono text-xs">{codeToShow}</pre>
                    <Button
                        size="icon" variant="ghost"
                        className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-zinc-400 hover:text-white hover:bg-zinc-800"
                        onClick={() => navigator.clipboard.writeText(codeToShow)}
                    >
                        <Copy className="h-3 w-3" />
                    </Button>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-primary/20">
            {/* Navbar */}
            <div className="border-b bg-card/50 backdrop-blur sticky top-0 z-50">
                <div className="container mx-auto h-16 flex items-center justify-between px-4">
                    <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
                        <Terminal className="h-6 w-6 text-primary" />
                        <span>Developers<span className="text-primary">.API</span></span>
                    </div>
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="sm" onClick={() => {
                            const pkgId = selectedService?.packages?.[0]?.id || "1day";
                            const serviceName = selectedService?.name || "Service";
                            const keyToUse = apiKey || "YOUR_API_KEY";
                            const fileBaseUrl = "https://.p9thcorps.store/api/external/v1";

                            const pkgList = selectedService?.packages?.map(p =>
                                `- ID: "${p.id}"\n  Name: ${p.display}\n  Price: $${p.price}\n  Days: ${p.days}`
                            ).join('\n\n') || "No packages available.";

                            const content = `API DOCUMENTATION - ${serviceName}
Generated: ${new Date().toLocaleString()}

BASE URL: ${fileBaseUrl}
API KEY:  ${keyToUse}

AVAILABLE PACKAGES (IDs):
---------------------------------------------------------
${pkgList}
---------------------------------------------------------

1. AUTHENTICATION
   Add header "X-API-Key: ${keyToUse}" to all requests.

2. GET /info
   Returns details about your API key usage and limits.
   
   Example:
   curl "${fileBaseUrl}/info" -H "X-API-Key: ${keyToUse}"

3. GET /products
   Returns available packages for ${serviceName}.
   
   Example:
   curl "${fileBaseUrl}/products" -H "X-API-Key: ${keyToUse}"

4. POST /keys/create
   Create a new license or user:pass.
   
   Parameters:
   - packageId: "${pkgId}" (Required)
   - type: "userpass" or "license"
   - customUsername: "optional_name"
   
   Example (User:Pass):
   curl -X POST "${fileBaseUrl}/keys/create" \\
     -H "X-API-Key: ${keyToUse}" \\
     -H "Content-Type: application/json" \\
     -d '{"packageId": "${pkgId}", "type": "userpass"}'

5. GET /keys/list
   List recent 100 keys created by you.

   Example:
   curl "${fileBaseUrl}/keys/list" -H "X-API-Key: ${keyToUse}"

6. POST /keys/delete
   Delete a credential.
   
   Example:
   curl -X POST "${fileBaseUrl}/keys/delete" \\
     -H "X-API-Key: ${keyToUse}" \\
     -H "Content-Type: application/json" \\
     -d '{"identifier": "username_or_license_key"}'

---------------------------------------------------------
ERROR CODES:
- INVALID_API_KEY: Key missing or wrong.
- DAILY_LIMIT_EXCEEDED: You hit your daily limit.
- IP_NOT_ALLOWED: Your IP is not whitelisted.
`;
                            const blob = new Blob([content], { type: 'text/plain' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `api-docs-${selectedService?.key || 'default'}.txt`;
                            document.body.appendChild(a);
                            a.click();
                            document.body.removeChild(a);
                            URL.revokeObjectURL(url);
                        }}>
                            <span className="mr-2">Download .txt</span> <Server className="h-3 w-3" />
                        </Button>

                        {loading ? <Loader2 className="animate-spin h-5 w-5 text-muted-foreground" /> : (
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-muted-foreground uppercase hidden md:inline">Context:</span>
                                <Select
                                    value={selectedService?.key}
                                    onValueChange={(val) => {
                                        const s = services.find(x => x.key === val);
                                        if (s) { setSelectedService(s); setCreatePackage(s.packages[0]?.id || ""); }
                                    }}
                                >
                                    <SelectTrigger className="w-[180px] h-8 text-xs font-medium bg-background">
                                        <SelectValue placeholder="Select Service" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {services.map(s => <SelectItem key={s.key} value={s.key}>{s.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="container mx-auto py-8 px-4 flex-1">
                <Tabs defaultValue="docs" className="space-y-8">
                    <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent gap-6">
                        <TabsTrigger value="docs" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 py-2">Documentation</TabsTrigger>
                        <TabsTrigger value="playground" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 py-2">Interactive Playground</TabsTrigger>
                    </TabsList>

                    {/* --- DOCUMENTATION --- */}
                    <TabsContent value="docs" className="space-y-8">
                        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-10">
                            {/* Docs Sidebar */}
                            <div className="hidden lg:block space-y-6 sticky top-24 h-fit text-sm">
                                <div>
                                    <h4 className="font-semibold mb-2 text-foreground">Getting Started</h4>
                                    <ul className="space-y-1 text-muted-foreground border-l ml-1 pl-4">
                                        <li><a href="#auth" className="hover:text-primary transition-colors block py-1">Authentication</a></li>
                                        <li><a href="#errors" className="hover:text-primary transition-colors block py-1">Errors & Codes</a></li>
                                    </ul>
                                </div>
                                <div>
                                    <h4 className="font-semibold mb-2 text-foreground">Endpoints</h4>
                                    <ul className="space-y-1 text-muted-foreground border-l ml-1 pl-4">
                                        <li><a href="#info" className="hover:text-primary transition-colors block py-1">GET /info</a></li>
                                        <li><a href="#products" className="hover:text-primary transition-colors block py-1">GET /products</a></li>
                                        <li><a href="#create" className="hover:text-primary transition-colors block py-1">POST /keys/create</a></li>
                                        <li><a href="#list" className="hover:text-primary transition-colors block py-1">GET /keys/list</a></li>
                                        <li><a href="#delete" className="hover:text-primary transition-colors block py-1">POST /keys/delete</a></li>
                                    </ul>
                                </div>
                            </div>

                            {/* Docs Main */}
                            <div className="space-y-16 max-w-4xl">

                                {/* Intro / Auth */}
                                <section id="auth" className="scroll-mt-24">
                                    <h1 className="text-4xl font-extrabold tracking-tight mb-4">Introduction</h1>
                                    <p className="text-lg text-muted-foreground mb-8">
                                        The External API allows you to integrate license generation specific to <strong>{selectedService?.name || 'our services'}</strong> directly into your platform.
                                        All endpoints accept JSON bodies and return JSON responses.
                                    </p>

                                    <div className="mb-6">
                                        <h2 className="text-2xl font-bold mb-4">Authentication</h2>
                                        <p className="text-muted-foreground mb-4">
                                            Authenticate requests via the <code>X-API-Key</code> header.
                                            <br />Failed authentication returns <code>401 Unauthorized</code>.
                                        </p>
                                        <div className="p-4 bg-muted rounded border border-l-4 border-l-primary">
                                            <div className="font-mono text-sm">X-API-Key: sk_live_xxxxxxxxxxxxxxxxxxxxxxxx</div>
                                        </div>
                                    </div>

                                    <div className="mb-6">
                                        <h3 className="font-semibold mb-2">Base URL</h3>
                                        {renderCode(baseUrl)}
                                    </div>
                                </section>

                                {/* GET /info */}
                                <section id="info" className="scroll-mt-24 border-t pt-10">
                                    <div className="flex items-center gap-2 mb-4">
                                        <Badge className="bg-blue-600 hover:bg-blue-700 text-white border-0">GET</Badge>
                                        <h2 className="text-2xl font-bold">/info</h2>
                                    </div>
                                    <p className="text-muted-foreground mb-4">Retrieve details about the current API Key, including daily limits and usage.</p>

                                    <h3 className="font-semibold text-sm mb-2">Request Example</h3>
                                    {renderCode(getSnippets('/info', 'GET'))}

                                    <h3 className="font-semibold text-sm mb-2 mt-4">Response Schema</h3>
                                    {renderCode(`{
  "success": true,
  "data": {
    "name": "Reseller A",
    "usage": {
      "total": 1250,
      "today": 45,
      "limit": 100
    }
  }
}`)}
                                </section>

                                {/* GET /products */}
                                <section id="products" className="scroll-mt-24 border-t pt-10">
                                    <div className="flex items-center gap-2 mb-4">
                                        <Badge className="bg-blue-600 hover:bg-blue-700 text-white border-0">GET</Badge>
                                        <h2 className="text-2xl font-bold">/products</h2>
                                    </div>
                                    <p className="text-muted-foreground mb-4">List all available packages (durations) for the linked service.</p>

                                    <h3 className="font-semibold text-sm mb-2">Request Example</h3>
                                    {renderCode(getSnippets('/products', 'GET'))}

                                    <h3 className="font-semibold text-sm mb-2 mt-4">Response Schema</h3>
                                    {renderCode(`{
  "success": true,
  "product": { "key": "AIMKILL", "name": "Aimkill Pro" },
  "packages": [
    { "id": "1day", "display": "1 Day", "price": 5, "days": 1 }
  ]
}`)}
                                </section>

                                {/* POST /keys/create */}
                                <section id="create" className="scroll-mt-24 border-t pt-10">
                                    <div className="flex items-center gap-2 mb-4">
                                        <Badge className="bg-green-600 hover:bg-green-700 text-white border-0">POST</Badge>
                                        <h2 className="text-2xl font-bold">/keys/create</h2>
                                    </div>
                                    <p className="text-muted-foreground mb-6">Create a new license key or user credential.</p>

                                    <Card className="mb-6">
                                        <CardHeader><CardTitle className="text-base">Body Parameters</CardTitle></CardHeader>
                                        <CardContent className="p-0">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead className="w-[150px]">Parameter</TableHead>
                                                        <TableHead className="w-[100px]">Type</TableHead>
                                                        <TableHead>Description</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    <TableRow>
                                                        <TableCell className="font-mono font-medium">packageId</TableCell>
                                                        <TableCell>String</TableCell>
                                                        <TableCell><strong>Required.</strong> ID of the package (e.g., "{selectedService?.packages?.[0]?.id || '1day'}").</TableCell>
                                                    </TableRow>
                                                    <TableRow>
                                                        <TableCell className="font-mono font-medium">type</TableCell>
                                                        <TableCell>String</TableCell>
                                                        <TableCell>Optional. <code>userpass</code> or <code>license</code>.</TableCell>
                                                    </TableRow>
                                                    <TableRow>
                                                        <TableCell className="font-mono font-medium">customUsername</TableCell>
                                                        <TableCell>String</TableCell>
                                                        <TableCell>Optional. Specify a custom username for <code>userpass</code> type. Must be unique.</TableCell>
                                                    </TableRow>
                                                    <TableRow>
                                                        <TableCell className="font-mono font-medium">uid</TableCell>
                                                        <TableCell>String</TableCell>
                                                        <TableCell><strong>Required if type="uid".</strong> The numeric UID to bypass.</TableCell>
                                                    </TableRow>
                                                </TableBody>
                                            </Table>
                                        </CardContent>
                                    </Card>

                                    <h3 className="font-semibold text-sm mb-2">Request Examples</h3>

                                    <div className="space-y-4">
                                        <div>
                                            <p className="text-xs text-muted-foreground mb-1 font-semibold">1. Create User:Pass Account</p>
                                            {renderCode(getSnippets('/keys/create', 'POST', {
                                                packageId: selectedService?.packages?.[0]?.id || '1day',
                                                type: 'userpass',
                                                customUsername: 'optional_user_123'
                                            }))}
                                        </div>

                                        <div>
                                            <p className="text-xs text-muted-foreground mb-1 font-semibold">2. Whitelist UID (Bypass)</p>
                                            {renderCode(getSnippets('/keys/create', 'POST', {
                                                packageId: selectedService?.packages?.[0]?.id || '1day',
                                                type: 'uid',
                                                uid: '12345678'
                                            }))}
                                        </div>
                                    </div>

                                    <h3 className="font-semibold text-sm mb-2 mt-6">Response Schema</h3>
                                    {renderCode(`{
  "success": true,
  "data": {
    "type": "userpass",
    "product": "${selectedService?.name || 'Product'}",
    "username": "user_xyz",
    "password": "generated_pass",
    "expiresAt": "2026-02-01T..."
  }
}`)}
                                </section>

                                {/* GET /keys/list */}
                                <section id="list" className="scroll-mt-24 border-t pt-10">
                                    <div className="flex items-center gap-2 mb-4">
                                        <Badge className="bg-blue-600 hover:bg-blue-700 text-white border-0">GET</Badge>
                                        <h2 className="text-2xl font-bold">/keys/list</h2>
                                    </div>
                                    <p className="text-muted-foreground mb-4">Return the 100 most recent keys created by your API key.</p>

                                    <h3 className="font-semibold text-sm mb-2">Request Example</h3>
                                    {renderCode(getSnippets('/keys/list', 'GET'))}

                                    <h3 className="font-semibold text-sm mb-2 mt-4">Response Schema</h3>
                                    {renderCode(`{
  "success": true,
  "count": 50,
  "keys": [
    { "type": "userpass", "username": "...", "status": "active", "createdAt": "..." }
  ]
}`)}
                                </section>

                                {/* POST /keys/delete */}
                                <section id="delete" className="scroll-mt-24 border-t pt-10">
                                    <div className="flex items-center gap-2 mb-4">
                                        <Badge className="bg-red-600 hover:bg-red-700 text-white border-0">POST</Badge>
                                        <h2 className="text-2xl font-bold">/keys/delete</h2>
                                    </div>
                                    <p className="text-muted-foreground mb-4">Revoke a key or user.</p>
                                    <Card className="mb-6">
                                        <CardHeader><CardTitle className="text-base">Body Parameters</CardTitle></CardHeader>
                                        <CardContent className="p-0">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead className="w-[150px]">Parameter</TableHead>
                                                        <TableHead className="w-[100px]">Type</TableHead>
                                                        <TableHead>Description</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    <TableRow>
                                                        <TableCell className="font-mono font-medium">identifier</TableCell>
                                                        <TableCell>String</TableCell>
                                                        <TableCell><strong>Required.</strong> The username or license key string.</TableCell>
                                                    </TableRow>
                                                </TableBody>
                                            </Table>
                                        </CardContent>
                                    </Card>
                                    <h3 className="font-semibold text-sm mb-2">Request Example</h3>
                                    {renderCode(getSnippets('/keys/delete', 'POST', { identifier: "username_or_license" }))}

                                    <h3 className="font-semibold text-sm mb-2 mt-4">Response Schema</h3>
                                </section>

                                {/* Errors Reference */}
                                <section id="errors" className="scroll-mt-24 border-t pt-10">
                                    <h2 className="text-2xl font-bold mb-6">Error Codes</h2>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>HTTP Code</TableHead>
                                                <TableHead>Error Code</TableHead>
                                                <TableHead>Description</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            <TableRow>
                                                <TableCell>400</TableCell>
                                                <TableCell className="font-mono text-xs">INVALID_PACKAGE</TableCell>
                                                <TableCell>The provided <code>packageId</code> does not exist.</TableCell>
                                            </TableRow>
                                            <TableRow>
                                                <TableCell>401</TableCell>
                                                <TableCell className="font-mono text-xs">INVALID_API_KEY</TableCell>
                                                <TableCell>The Header <code>X-API-Key</code> is missing or incorrect.</TableCell>
                                            </TableRow>
                                            <TableRow>
                                                <TableCell>403</TableCell>
                                                <TableCell className="font-mono text-xs">IP_NOT_ALLOWED</TableCell>
                                                <TableCell>Your IP address is not whitelisted.</TableCell>
                                            </TableRow>
                                            <TableRow>
                                                <TableCell>429</TableCell>
                                                <TableCell className="font-mono text-xs">DAILY_LIMIT_EXCEEDED</TableCell>
                                                <TableCell>You have reached your daily creation limit. Returns <code>resetAt</code>.</TableCell>
                                            </TableRow>
                                        </TableBody>
                                    </Table>
                                </section>

                            </div>
                        </div>
                    </TabsContent>

                    {/* --- PLAYGROUND --- */}
                    <TabsContent value="playground" className="space-y-6">
                        <div className="flex flex-col lg:flex-row gap-6 h-[800px]">
                            {/* Left Controls */}
                            <div className="flex-1 space-y-6 overflow-auto pr-2">
                                <Card>
                                    <CardHeader className="py-4"><CardTitle className="text-sm">1. Credentials</CardTitle></CardHeader>
                                    <CardContent>
                                        <div className="flex gap-2">
                                            <Input
                                                type="password"
                                                placeholder="sk_live_..."
                                                value={apiKey}
                                                onChange={e => setApiKey(e.target.value)}
                                                onBlur={syncServiceFromKey}
                                                className="font-mono"
                                            />
                                            <Button variant="outline" onClick={syncServiceFromKey} title="Auto-detect Service">
                                                <Terminal className="h-4 w-4" />
                                            </Button>
                                        </div>
                                        <p className="text-[10px] text-muted-foreground mt-2">
                                            Enter your key to auto-switch the panel to your service.
                                        </p>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader className="py-4"><CardTitle className="text-sm">2. Endpoint Selection</CardTitle></CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="grid grid-cols-2 gap-2">
                                            <Button variant={testTab === 'info' ? 'default' : 'outline'} onClick={() => setTestTab('info')} className="justify-start"><Info className="mr-2 h-4 w-4" /> Info</Button>
                                            <Button variant={testTab === 'products' ? 'default' : 'outline'} onClick={() => setTestTab('products')} className="justify-start"><Server className="mr-2 h-4 w-4" /> Products</Button>
                                            <Button variant={testTab === 'create' ? 'default' : 'outline'} onClick={() => setTestTab('create')} className="justify-start"><Plus className="mr-2 h-4 w-4" /> Create</Button>
                                            <Button variant={testTab === 'list' ? 'default' : 'outline'} onClick={() => setTestTab('list')} className="justify-start"><List className="mr-2 h-4 w-4" /> List</Button>
                                            <Button variant={testTab === 'delete' ? 'default' : 'outline'} onClick={() => setTestTab('delete')} className="justify-start text-red-500 hover:text-red-600"><Trash2 className="mr-2 h-4 w-4" /> Delete</Button>
                                        </div>

                                        {/* Dynamic Forms */}
                                        <div className="bg-muted/50 p-4 rounded-lg border mt-4">
                                            {testTab === 'create' && (
                                                <div className="space-y-4">
                                                    <div className="space-y-2">
                                                        <Label>Package</Label>
                                                        <Select value={createPackage} onValueChange={setCreatePackage}>
                                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                                            <SelectContent>
                                                                {selectedService?.packages?.length ? (
                                                                    selectedService.packages.map(p => <SelectItem key={p.id} value={p.id}>{p.display}</SelectItem>)
                                                                ) : (
                                                                    <SelectItem value="none" disabled>No packages available</SelectItem>
                                                                )}
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label>Type</Label>
                                                        <Select value={createType} onValueChange={setCreateType}>
                                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="userpass">User:Pass</SelectItem>
                                                                <SelectItem value="license">License</SelectItem>
                                                                <SelectItem value="uid">UID Bypass</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>

                                                    {createType === 'uid' ? (
                                                        <div className="space-y-2">
                                                            <Label>Target UID</Label>
                                                            <Input placeholder="12345678" value={customUser} onChange={e => setCustomUser(e.target.value)} />
                                                            <p className="text-[10px] text-muted-foreground">The game UID to whitelist.</p>
                                                        </div>
                                                    ) : (
                                                        <div className="space-y-2">
                                                            <Label>Custom Username</Label>
                                                            <Input placeholder="Optional" value={customUser} onChange={e => setCustomUser(e.target.value)} />
                                                        </div>
                                                    )}

                                                    <Button className="w-full mt-2" onClick={() => handleAction('/keys/create', 'POST', { packageId: createPackage, type: createType, [createType === 'uid' ? 'uid' : 'customUsername']: customUser })}>Send Request</Button>
                                                </div>
                                            )}

                                            {testTab === 'delete' && (
                                                <div className="space-y-4">
                                                    <div className="space-y-2">
                                                        <Label>Identifier to Delete</Label>
                                                        <Input placeholder="Username or Key" value={deleteIdentifier} onChange={e => setDeleteIdentifier(e.target.value)} />
                                                    </div>
                                                    <Button variant="destructive" className="w-full mt-2" onClick={() => handleAction('/keys/delete', 'POST', { identifier: deleteIdentifier })}>Send Request</Button>
                                                </div>
                                            )}

                                            {testTab === 'info' && <Button variant="secondary" className="w-full" onClick={() => handleAction('/info', 'GET')}>Fetch Info</Button>}
                                            {testTab === 'products' && <Button variant="secondary" className="w-full" onClick={() => handleAction('/products', 'GET')}>Fetch Products</Button>}
                                            {testTab === 'list' && <Button variant="secondary" className="w-full" onClick={() => handleAction('/keys/list', 'GET')}>Fetch List</Button>}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Right Console */}
                            <div className="flex-1 flex flex-col bg-zinc-950 rounded-lg border border-zinc-800 shadow-xl overflow-hidden">
                                <div className="bg-zinc-900 px-4 py-2 border-b border-zinc-800 flex justify-between items-center">
                                    <span className="text-xs font-mono text-zinc-400">Console Output</span>
                                    <Button variant="ghost" size="sm" className="h-6 text-[10px] hover:bg-zinc-800 text-zinc-400" onClick={() => setLogs([])}>Clear</Button>
                                </div>
                                <div className="flex-1 overflow-auto p-4 space-y-4 text-xs font-mono">
                                    {logs.length === 0 && <div className="text-zinc-600 text-center mt-20">Ready for requests...</div>}
                                    {logs.map((log, i) => (
                                        <div key={i} className="animate-in slide-in-from-left-2 fade-in">
                                            <div className="flex items-center gap-2 mb-1 opacity-70">
                                                <span className="text-[10px] text-zinc-500">{log.timestamp}</span>
                                                {log.type === 'req' && <Badge variant="outline" className="text-blue-400 border-blue-900 bg-blue-950/30 px-1 py-0 h-4 min-w-[30px] justify-center">REQ</Badge>}
                                                {log.type === 'res' && <Badge variant="outline" className="text-green-400 border-green-900 bg-green-950/30 px-1 py-0 h-4 min-w-[30px] justify-center">200</Badge>}
                                                {log.type === 'err' && <Badge variant="outline" className="text-red-400 border-red-900 bg-red-950/30 px-1 py-0 h-4 min-w-[30px] justify-center">ERR</Badge>}
                                            </div>
                                            <pre className={`whitespace-pre-wrap break-all p-2 rounded ${log.type === 'req' ? 'text-zinc-400' : 'text-zinc-100 bg-zinc-900/50'}`}>
                                                {JSON.stringify(log.content, null, 2)}
                                            </pre>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </div >
    );
}

export default function ApiDocsPage() {
    return (
        <Suspense fallback={<div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>}>
            <ApiDocsContent />
        </Suspense>
    );
}

