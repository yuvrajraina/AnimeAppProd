import { TriangleAlert } from "lucide-react";

function ErrorMessage({ message }) {
  return (
    <div className="error-message" role="alert">
      <TriangleAlert size={22} aria-hidden="true" />
      {message}
    </div>
  );
}

export default ErrorMessage;
