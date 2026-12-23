'use client';

import CommentableButton from '@/components/ui/buttons/CommentableButton';
import { useAppSelector } from '@/hooks/globalState.hook';
import { MemeberUser } from '@/features/user/types/user';
import { useState } from 'react';
import { SlOptions } from 'react-icons/sl';
import { user as currentUser } from '../../../store/slices/user.slice';
import { useDeleteComment } from '@/features/comment/hooks/useDeleteComment';
import { useCommentContext } from '@/context/CommentsProvider.context';
import { useUpdateComment } from '@/features/comment/hooks/useUpdateComment';
import { CommentStatus } from '@/features/comment/enums/enums';
import toast from 'react-hot-toast';
import DeleteConfirmation from '@/components/ui/DeleteConfirmation';
import { IoFlagOutline } from 'react-icons/io5';
import { AiOutlineEye, AiOutlineEyeInvisible } from 'react-icons/ai';
import { FiTrash2 } from 'react-icons/fi';
import { LuPencilLine } from 'react-icons/lu';
import { useDropdown } from '@/hooks/useDropdown';

const CommentOptions = ({
  user,
  commentId,
  parentCommentId,
  isHidden = false,
}: {
  user: MemeberUser;
  commentId: string;
  parentCommentId?: string;
  isHidden?: boolean;
}) => {
  const { id } = useAppSelector(currentUser);
  const { setOpenCommentUpdate, setParentId, parentId, referenceId } =
    useCommentContext();
  const [openDeleteConfirmation, setOpenDeleteConfirmation] =
    useState<boolean>(false);
  const { deleteComment, isLoading: isDeleting } = useDeleteComment();
  const { updateComment, isLodding: isUpdating } = useUpdateComment();
  const isLoading = isDeleting || isUpdating;

  const {
    isOpen,
    onClose,
    onToggle,
    dropdownRef: optionsRef,
    buttonRef,
  } = useDropdown();

  const commentOptions = [
    {
      forAll: true,
      option: 'الإبلاغ عن التعليق',
      Icon: IoFlagOutline,
      onClick: () => {
        onClose();
      },
    },
  ];

  function handleUpdateCommetnStatus() {
    if (!referenceId) {
      toast.error('حدث خطأ ما. رجاء أعد المحاولة');
      return;
    }

    updateComment(
      {
        commentId,
        referenceId,
        parentId,
        content: '',
        status: isHidden ? CommentStatus.active : CommentStatus.hidden,
      },
      {
        onSuccess: () => {
          toast.success(
            isHidden
              ? 'تم إعادة إظهار التعليق بنجاح'
              : 'تم إخفاء التعليق بنجاح',
          );
          onClose();
        },
      },
    );
  }

  function handleDeleteComment() {
    if (!referenceId) {
      toast.error('حدث خطأ ما. رجاء المحاولة لاحقا');
      return;
    }

    deleteComment(
      {
        commentId,
        referenceId,
        parentId,
      },
      {
        onSuccess: () => {
          toast.success('تم حذف التعليق بنجاح');
          setOpenDeleteConfirmation(false);
          onClose();
        },
      },
    );
  }

  const ownCommentOptions = [
    {
      forAll: false,
      option: 'تعديل التعليق',
      Icon: LuPencilLine,
      onClick: () => {
        setOpenCommentUpdate(commentId);
        onClose();
      },
    },
    {
      forAll: false,
      option: isHidden ? 'إظهار التعليق' : 'إخفاء التعليق',
      Icon: isHidden ? AiOutlineEye : AiOutlineEyeInvisible,
      onClick: handleUpdateCommetnStatus,
    },
    {
      forAll: false,
      option: 'حذف التعليق',
      Icon: FiTrash2,
      onClick: () => setOpenDeleteConfirmation(true),
    },
  ];

  return (
    <div className="">
      <CommentableButton
        padding="p-2 relative z-[80]"
        onClick={() => {
          setParentId(parentCommentId);
          onToggle();
        }}
        buttonRef={buttonRef}
        disabled={isLoading}
      >
        <SlOptions className="sm:text-lg text-base" />
      </CommentableButton>

      <div className="relative z-90">
        {isOpen && (
          <div
            className="absolute top-full sm:right-0 left-0 bg-surface-3 text-nowrap rounded flex flex-col overflow-hidden py-2 sm:w-40 w-32 text-color-1"
            ref={optionsRef}
          >
            {user?.id !== id &&
              commentOptions.map((op) => (
                <button
                  key={op.option}
                  className="px-4 py-2 hover:bg-surface-hover duration-200 transition-colors text-start cursor-pointer flex gap-2 items-center sm:text-base text-sm"
                  onClick={op.onClick}
                  disabled={isLoading}
                >
                  <op.Icon className="sm:text-xl text-lg" />
                  <span>{op.option}</span>
                </button>
              ))}

            {user?.id === id &&
              ownCommentOptions.map((op) => (
                <button
                  key={op.option}
                  className="px-4 py-2 hover:bg-surface-hover duration-200 transition-colors text-start cursor-pointer flex gap-2 items-center sm:text-base text-sm"
                  onClick={op.onClick}
                >
                  <op.Icon className="sm:text-xl text-lg" />
                  <span>{op.option}</span>
                </button>
              ))}
          </div>
        )}
      </div>

      {openDeleteConfirmation && (
        <DeleteConfirmation
          onClose={() => {
            setOpenDeleteConfirmation(false);
            onClose();
          }}
          onDelete={handleDeleteComment}
          isDeleting={isDeleting}
          itemName="هذا التعليق"
        />
      )}
    </div>
  );
};

export default CommentOptions;
