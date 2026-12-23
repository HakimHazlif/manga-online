export const CancelButton = ({ onClose }: { onClose: () => void }) => {
  return (
    <button
      type="button"
      className="bg-slate-300 hover:bg-gray-300 transition duration-300 text-black font-semibold sm:text-lg text-base py-2 md:px-8 sm:px-6 px-4 rounded-md cursor-pointer"
      onClick={onClose}
    >
      إلغاء
    </button>
  );
};
