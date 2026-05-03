import { LoaderCircle } from "lucide-react";

function Loading() {
  return (
    <div className="loading" role="status">
      <LoaderCircle className="spin-icon" size={24} aria-hidden="true" />
      Loading anime...
    </div>
  );
}

export default Loading;
