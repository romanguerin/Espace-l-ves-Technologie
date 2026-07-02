interface SuccessMessageProps {
  title?: string;
  message?: string;
  onClose?: () => void;
}

export default function SuccessMessage({
  title = "Travail soumis avec succès",
  message = "Votre fichier a bien été enregistré. Vous pouvez le retrouver dans votre profil.",
  onClose,
}: SuccessMessageProps) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-green-200 bg-green-50 p-6 text-center"
    >
      <div className="text-4xl">✅</div>
      <h3 className="mt-3 text-lg font-semibold text-green-900">{title}</h3>
      <p className="mt-2 text-sm text-green-800">{message}</p>
      {onClose && (
        <button
          onClick={onClose}
          className="mt-4 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
        >
          Soumettre un autre travail
        </button>
      )}
    </div>
  );
}
