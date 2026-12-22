import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Download,
  LogOut,
  RefreshCw,
  Settings2,
  Upload,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { CustomFirebaseConfig } from '../types/anatomy';

interface SyncModalProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  authLoading: boolean;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  syncMessage: string;
  isCustomFirebase: boolean;
  activeProjectId: string;
  customConfig: CustomFirebaseConfig | null;
  onGoogleSignIn: () => Promise<void>;
  onGoogleSignOut: () => Promise<void>;
  onForceSync: () => Promise<void>;
  onSaveCustomFirebase: (config: CustomFirebaseConfig | null) => Promise<void>;
  onExportJson: () => void;
  onImportJson: (file: File) => Promise<void>;
}

export const SyncModal: React.FC<SyncModalProps> = ({
  open,
  onClose,
  user,
  authLoading,
  syncStatus,
  syncMessage,
  isCustomFirebase,
  activeProjectId,
  customConfig,
  onGoogleSignIn,
  onGoogleSignOut,
  onForceSync,
  onSaveCustomFirebase,
  onExportJson,
  onImportJson,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [jsonPaste, setJsonPaste] = useState('');
  const [apiKey, setApiKey] = useState(customConfig?.apiKey ?? '');
  const [authDomain, setAuthDomain] = useState(customConfig?.authDomain ?? '');
  const [projectId, setProjectId] = useState(customConfig?.projectId ?? '');
  const [appId, setAppId] = useState(customConfig?.appId ?? '');
  const [databaseId, setDatabaseId] = useState(customConfig?.firestoreDatabaseId ?? '');
  const [formFeedback, setFormFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );

  if (!open) return null;

  const handleParseJsonSnippet = () => {
    setFormFeedback(null);
    try {
      const cleaned = jsonPaste
        .replace(/const\s+\w+\s*=\s*/g, '')
        .replace(/;\s*$/, '')
        .replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')
        .replace(/'/g, '"');
      const parsed = JSON.parse(cleaned) as Partial<CustomFirebaseConfig>;
      if (!parsed.apiKey || !parsed.projectId || !parsed.authDomain || !parsed.appId) {
        setFormFeedback({
          type: 'err',
          text: 'Cấu hình thiếu trường bắt buộc (apiKey, authDomain, projectId, appId).',
        });
        return;
      }
      setApiKey(parsed.apiKey);
      setAuthDomain(parsed.authDomain);
      setProjectId(parsed.projectId);
      setAppId(parsed.appId);
      setDatabaseId(parsed.firestoreDatabaseId ?? '');
      setFormFeedback({
        type: 'ok',
        text: 'Đã điền tự động từ đoạn mã cấu hình. Nhấn "Lưu cấu hình Firebase" để kích hoạt.',
      });
    } catch {
      setFormFeedback({
        type: 'err',
        text: 'Không đọc được định dạng JSON. Hãy kiểm tra lại hoặc điền trực tiếp từng ô bên dưới.',
      });
    }
  };

  const handleSubmitCustomFirebase = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormFeedback(null);
    if (!apiKey.trim() || !authDomain.trim() || !projectId.trim() || !appId.trim()) {
      setFormFeedback({
        type: 'err',
        text: 'Vui lòng nhập đủ apiKey, authDomain, projectId và appId.',
      });
      return;
    }

    try {
      await onSaveCustomFirebase({
        apiKey: apiKey.trim(),
        authDomain: authDomain.trim(),
        projectId: projectId.trim(),
        appId: appId.trim(),
        firestoreDatabaseId: databaseId.trim() || undefined,
      });
      setFormFeedback({
        type: 'ok',
        text: 'Đã kết nối sang dự án Firebase cá nhân của bạn.',
      });
    } catch (err) {
      setFormFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Không thể khởi tạo cấu hình Firebase.',
      });
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormFeedback(null);
    try {
      await onImportJson(file);
      setFormFeedback({
        type: 'ok',
        text: 'Đã nhập dữ liệu học tập và tọa độ nhãn thành công.',
      });
    } catch (err) {
      setFormFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Tệp JSON không hợp lệ.',
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sync-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden max-h-[90vh] flex flex-col"
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 id="sync-modal-title" className="text-base font-bold text-slate-900">
              Kết nối Google & Đồng bộ đa thiết bị
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Lưu tiến độ học, tọa độ Edit Mode và thông số cắt ảnh giữa máy tính & điện thoại
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại đồng bộ"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Google Auth & Cloud Sync Section */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <Cloud className="w-4 h-4 text-sky-600" />
                Tài khoản Google (Cloud Firestore)
              </h3>
              <span className="font-mono-nums text-xs text-slate-500">
                {isCustomFirebase ? `Cá nhân · ${activeProjectId}` : `Mặc định · ${activeProjectId}`}
              </span>
            </div>

            {user ? (
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {user.displayName || 'Học viên Giải phẫu'}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={onGoogleSignOut}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Đăng xuất
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80 text-xs">
                  <span className="text-slate-600 flex items-center gap-1.5">
                    {syncStatus === 'synced' && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    )}
                    {syncMessage || 'Đang đồng bộ thời gian thực'}
                  </span>
                  <button
                    type="button"
                    onClick={onForceSync}
                    disabled={syncStatus === 'syncing'}
                    className="inline-flex items-center gap-1 text-sky-700 font-semibold hover:text-sky-800 disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`}
                    />
                    Đồng bộ ngay
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Khi chưa đăng nhập, mọi tiến độ học và tọa độ chỉnh sửa vẫn tự động lưu cục bộ trong trình duyệt (localStorage). Đăng nhập bằng Google để đồng bộ thời gian thực sang điện thoại hoặc máy tính bảng.
                </p>
                <button
                  type="button"
                  onClick={onGoogleSignIn}
                  disabled={authLoading}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-60 rounded-lg transition-colors"
                >
                  <Cloud className="w-4 h-4" />
                  {authLoading ? 'Đang kết nối Google...' : 'Đăng nhập bằng Google'}
                </button>
                {syncStatus === 'error' && syncMessage && (
                  <p className="text-xs text-rose-700">{syncMessage}</p>
                )}
              </div>
            )}
          </section>

          {/* Local JSON Backup & Restore */}
          <section className="pt-4 border-t border-slate-200 space-y-2.5">
            <h3 className="text-sm font-semibold text-slate-900">
              Sao lưu & Chuyển dữ liệu nhanh (.JSON)
            </h3>
            <p className="text-xs text-slate-500">
              Xuất toàn bộ tiến độ, khung cắt ảnh và tọa độ 5 bài ra tệp .JSON để lưu dự phòng hoặc nhập sang thiết bị khác.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onExportJson}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-sky-600" />
                Xuất dữ liệu (.JSON)
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-sky-600" />
                Nhập dữ liệu (.JSON)
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </section>

          {/* Custom Firebase Config Section */}
          <section className="pt-4 border-t border-slate-200 space-y-3">
            <button
              type="button"
              onClick={() => setShowCustomForm((prev) => !prev)}
              aria-expanded={showCustomForm}
              className="w-full flex items-center justify-between text-left text-sm font-semibold text-slate-900 hover:text-sky-700 transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Settings2 className="w-4 h-4 text-slate-500" />
                Cài đặt Kết nối Firebase cá nhân (tùy chọn)
              </span>
              <span className="text-xs font-medium text-sky-700">
                {showCustomForm ? 'Thu gọn' : 'Mở cấu hình'}
              </span>
            </button>

            {showCustomForm && (
              <form onSubmit={handleSubmitCustomFirebase} className="space-y-3 pt-1">
                <div>
                  <label
                    htmlFor="firebase-json-paste"
                    className="block text-xs font-medium text-slate-600 mb-1"
                  >
                    Dán nhanh đối tượng <code className="font-mono-nums">firebaseConfig</code>
                  </label>
                  <div className="flex gap-2">
                    <textarea
                      id="firebase-json-paste"
                      rows={2}
                      value={jsonPaste}
                      onChange={(e) => setJsonPaste(e.target.value)}
                      placeholder='{"apiKey": "...", "authDomain": "...", "projectId": "...", "appId": "..."}'
                      className="flex-1 px-2.5 py-1.5 font-mono-nums text-xs border border-slate-300 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={handleParseJsonSnippet}
                      className="px-3 py-1.5 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg self-start whitespace-nowrap"
                    >
                      Điền tự động
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <label className="block">
                    <span className="text-xs font-medium text-slate-600">apiKey *</span>
                    <input
                      type="text"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      className="mt-0.5 w-full px-2.5 py-1.5 font-mono-nums text-xs border border-slate-300 rounded-lg"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium text-slate-600">authDomain *</span>
                    <input
                      type="text"
                      value={authDomain}
                      onChange={(e) => setAuthDomain(e.target.value)}
                      className="mt-0.5 w-full px-2.5 py-1.5 font-mono-nums text-xs border border-slate-300 rounded-lg"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium text-slate-600">projectId *</span>
                    <input
                      type="text"
                      value={projectId}
                      onChange={(e) => setProjectId(e.target.value)}
                      className="mt-0.5 w-full px-2.5 py-1.5 font-mono-nums text-xs border border-slate-300 rounded-lg"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium text-slate-600">appId *</span>
                    <input
                      type="text"
                      value={appId}
                      onChange={(e) => setAppId(e.target.value)}
                      className="mt-0.5 w-full px-2.5 py-1.5 font-mono-nums text-xs border border-slate-300 rounded-lg"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    firestoreDatabaseId (để trống nếu dùng database mặc định)
                  </span>
                  <input
                    type="text"
                    value={databaseId}
                    onChange={(e) => setDatabaseId(e.target.value)}
                    placeholder="(default)"
                    className="mt-0.5 w-full px-2.5 py-1.5 font-mono-nums text-xs border border-slate-300 rounded-lg"
                  />
                </label>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 px-3 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors"
                  >
                    Lưu cấu hình Firebase
                  </button>
                  {isCustomFirebase && (
                    <button
                      type="button"
                      onClick={() => onSaveCustomFirebase(null)}
                      className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg"
                    >
                      Dùng Firebase mặc định
                    </button>
                  )}
                </div>
              </form>
            )}
          </section>

          {formFeedback && (
            <div
              className={`p-3 rounded-lg text-xs font-medium border ${
                formFeedback.type === 'ok'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}
            >
              {formFeedback.text}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
