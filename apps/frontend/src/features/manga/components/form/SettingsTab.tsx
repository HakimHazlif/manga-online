'use client';

import { Field } from 'formik';

type SettingsTabProps = {
  /** Needs the `manage_hot_manga` permission. */
  canManageHot: boolean;
};

const SettingsTab = ({ canManageHot }: SettingsTabProps) => (
  <div className="flex flex-col gap-4">
    <label className="flex cursor-pointer items-center gap-2 text-color-2">
      <Field
        type="checkbox"
        name="caution"
        className="size-4 accent-primary-500"
      />
      محتوى يتطلب تنبيها
    </label>

    {canManageHot && (
      <label className="flex cursor-pointer items-center gap-2 text-color-2">
        <Field
          type="checkbox"
          name="hot"
          className="size-4 accent-primary-500"
        />
        مانجا رائجة (تظهر في قسم الرائج)
      </label>
    )}
  </div>
);

export default SettingsTab;
