'use client';

import { TombIcon } from '@/components/icons/TombIcon';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { validateImageFile } from '@/constants/upload';
import type { Tombstone } from '@/gql/graphql';
import { useAuth } from '@/lib/AuthContext';
import { useImageUpload } from '@/lib/useImageUpload';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, X } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { CATEGORY_IDS, type CategoryId } from '@/constants/categories';
import { pickRandomName } from '../../constants/randomNames';
import { useSheetState } from '../../hooks/useSheetState';
import {
  useTombstoneSubmit,
  type SubmitSuccess
} from '../../hooks/useTombstoneSubmit';
import {
  burialSchema,
  type BurialFormValues
} from '../../schemas/burial.schema';
import { enumToBurialStyle, enumToCategoryId } from '../../utils/converters';
import { generateTagSuggestions } from '../../utils/generateTagSuggestions';

import { BuryAnimation } from './BuryAnimation';
import { BuryToolbar } from './BuryToolbar';
import { SelectedOptions } from './SelectedOptions';
import { CategorySheet } from './sheets/CategorySheet';
import { DateSheet } from './sheets/DateSheet';
import { LocationSheet } from './sheets/LocationSheet';
import { TagSheet } from './sheets/TagSheet';

type Phase = 'form' | 'animating';

const CREATE_ANIMATION_DURATION_MS = 3000;

export interface BuryComposerProps {
  mode?: 'create' | 'edit';
  initialData?: Tombstone;
}

export function BuryComposer({
  mode = 'create',
  initialData
}: BuryComposerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading: authLoading } = useAuth();

  const [phase, setPhase] = useState<Phase>('form');
  const sheetState = useSheetState();
  const [imagePreview, setImagePreview] = useState<string | null>(
    initialData?.imageUrl || null
  );
  const [showErrors, setShowErrors] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isEditMode = mode === 'edit';

  // 비로그인 시 로그인 페이지로 리다이렉트 (returnTo 포함)
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/sign-in?returnTo=/bury');
    }
  }, [authLoading, user, router]);

  // R2 이미지 업로드 훅
  const { upload: uploadImage, isUploading: isImageUploading } = useImageUpload(
    {
      type: 'tombstone',
      onSuccess: (url) => {
        setImagePreview(url);
        toast.success('Image uploaded!');
      },
      onError: (err) => {
        toast.error(err.message || 'Failed to upload image');
      }
    }
  );

  // Submit 성공 시 라우팅: create는 애니메이션 후 완료 페이지, edit은 상세로
  const handleSubmitSuccess = useCallback(
    (result: SubmitSuccess) => {
      if (result.mode === 'create') {
        setPhase('animating');
        setTimeout(() => {
          router.push(`/bury/complete/${result.tombstoneId}`);
        }, CREATE_ANIMATION_DURATION_MS);
        return;
      }
      router.push(`/grave/${result.tombstoneId}`);
    },
    [router]
  );

  const { submit, isFetching, error } = useTombstoneSubmit({
    mode,
    initialData,
    imagePreview,
    onSuccess: handleSubmitSuccess
  });

  // 쿼리 파라미터에서 초기 위치 가져오기 (지도 페이지에서 전달)
  const initialLocation = useMemo(() => {
    const lat = searchParams.get('lat');
    const lng = searchParams.get('lng');
    const location = searchParams.get('location');
    const placeId = searchParams.get('placeId');
    const placeName = searchParams.get('placeName');

    if (lat && lng) {
      return {
        name: location ? decodeURIComponent(location) : 'Selected Location',
        lat: parseFloat(lat),
        lng: parseFloat(lng),
        googlePlaceId: placeId || undefined,
        placeName: placeName ? decodeURIComponent(placeName) : undefined
      };
    }
    return undefined;
  }, [searchParams]);

  // 쿼리 파라미터에서 초기 카테고리 가져오기 (랜딩에서 전달)
  const initialCategory = useMemo(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam && CATEGORY_IDS.includes(categoryParam as CategoryId)) {
      return categoryParam as CategoryId;
    }
    return undefined;
  }, [searchParams]);

  // Edit 모드일 때 초기값 변환
  const editModeDefaults = useMemo(() => {
    if (!initialData) return null;
    return {
      burialStyle: enumToBurialStyle[initialData.burialStyle] || 'tombstone',
      title: initialData.title,
      birthDate: initialData.birthDate
        ? new Date(initialData.birthDate)
        : undefined,
      deathDate: new Date(initialData.deathDate),
      story: initialData.story,
      category: initialData.category
        ? enumToCategoryId[initialData.category]
        : undefined,
      location: initialData.location
        ? {
            name: initialData.location.name || '',
            lat: initialData.location.lat || 0,
            lng: initialData.location.lng || 0
          }
        : undefined,
      hashtags: initialData.hashtags || [],
      anonymousName: initialData.anonymousName,
      imageFile: undefined
    } as BurialFormValues;
  }, [initialData]);

  const form = useForm<BurialFormValues>({
    resolver: zodResolver(burialSchema),
    defaultValues: editModeDefaults || {
      burialStyle: 'tombstone',
      title: '',
      birthDate: undefined,
      deathDate: undefined,
      story: '',
      category: initialCategory,
      location: initialLocation,
      hashtags: [],
      anonymousName: '',
      imageFile: undefined
    },
    mode: 'onChange'
  });

  // 수정 모드 초기값 변경 시 폼 리셋
  useEffect(() => {
    if (editModeDefaults) {
      form.reset(editModeDefaults);
    }
  }, [editModeDefaults, form]);

  // 쿼리 파라미터에서 초기 위치 설정
  useEffect(() => {
    if (initialLocation && !form.getValues('location')) {
      form.setValue('location', initialLocation, { shouldValidate: true });
    }
  }, [initialLocation, form]);

  // 쿼리 파라미터에서 초기 카테고리 설정
  useEffect(() => {
    if (initialCategory && !form.getValues('category')) {
      form.setValue('category', initialCategory, { shouldValidate: true });
    }
  }, [initialCategory, form]);

  // 클라이언트에서만 랜덤 닉네임 설정
  useEffect(() => {
    if (!form.getValues('anonymousName')) {
      form.setValue('anonymousName', pickRandomName());
    }
  }, [form]);

  const watchedValues = form.watch();
  const storyLength = watchedValues.story?.length || 0;

  // 태그 추천 생성
  const suggestedTags = useMemo(() => {
    return generateTagSuggestions(
      watchedValues.title || '',
      watchedValues.story || ''
    );
  }, [watchedValues.title, watchedValues.story]);

  // 태그 처리
  const handleAddTag = (tag: string) => {
    const tagToAdd = tag.trim().replace(/^#/, '');
    if (tagToAdd && (watchedValues.hashtags?.length || 0) < 5) {
      const currentTags = watchedValues.hashtags || [];
      if (!currentTags.includes(tagToAdd)) {
        form.setValue('hashtags', [...currentTags, tagToAdd]);
      }
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const currentTags = watchedValues.hashtags || [];
    form.setValue(
      'hashtags',
      currentTags.filter((t) => t !== tagToRemove)
    );
  };

  // 이미지 처리
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 통합 검증 (타입, 확장자, 크기)
    const validation = validateImageFile(file, 'tombstone');
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }

    form.setValue('imageFile', file);
    await uploadImage(file);
  };

  const handleRemoveImage = () => {
    form.setValue('imageFile', undefined as never);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // 제출
  const isValid =
    (watchedValues.title?.length || 0) >= 3 &&
    watchedValues.deathDate &&
    (watchedValues.story?.length || 0) >= 10 &&
    watchedValues.category &&
    watchedValues.location;

  // 로딩 상태
  if (authLoading) {
    return (
      <div className='flex min-h-[60vh] items-center justify-center'>
        <Loader2 className='text-brand h-8 w-8 animate-spin' />
      </div>
    );
  }

  // 애니메이션 단계
  if (phase === 'animating') {
    return <BuryAnimation />;
  }

  return (
    <div className='mx-auto w-full max-w-2xl px-4 py-6'>
      <form onSubmit={form.handleSubmit(submit)} className='space-y-4'>
        {/* Header */}
        <h1 className='text-xl font-semibold text-white'>
          What are you burying?
        </h1>

        {/* Title */}
        <div>
          <div className='flex items-center gap-2'>
            <Input
              {...form.register('title')}
              placeholder='my diet, that drunk text...'
              className={`focus:ring-brand h-12 flex-1 rounded-xl bg-transparent px-4 text-white placeholder:text-zinc-500 focus:ring-1 ${
                showErrors && (watchedValues.title?.length || 0) < 3
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                  : 'focus:border-brand border-zinc-700'
              }`}
              maxLength={100}
            />
            <span className='shrink-0 text-lg font-medium text-zinc-400'>
              , R.I.P.
            </span>
          </div>
          <div
            className={`mt-1 text-right text-xs ${
              showErrors && (watchedValues.title?.length || 0) < 3
                ? 'text-red-400'
                : (watchedValues.title?.length || 0) < 3
                  ? 'text-zinc-500'
                  : 'text-zinc-600'
            }`}
          >
            {(watchedValues.title?.length || 0) < 3
              ? `${watchedValues.title?.length || 0}/3 min`
              : `${watchedValues.title?.length || 0}/100`}
          </div>
        </div>

        {/* Story */}
        <div>
          <Textarea
            {...form.register('story')}
            placeholder='What happened? Let it all out...'
            rows={4}
            className={`focus:ring-brand min-h-[120px] resize-none rounded-xl bg-transparent px-4 py-3 text-white placeholder:text-zinc-500 focus:ring-1 ${
              showErrors && storyLength < 10
                ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                : 'focus:border-brand border-zinc-700'
            }`}
            maxLength={500}
          />
          <div
            className={`mt-1 text-right text-xs ${
              storyLength > 500
                ? 'text-red-400'
                : showErrors && storyLength < 10
                  ? 'text-red-400'
                  : storyLength < 10
                    ? 'text-zinc-500'
                    : 'text-zinc-600'
            }`}
          >
            {storyLength < 10 ? `${storyLength}/10 min` : `${storyLength}/500`}
          </div>
        </div>

        {/* Image Preview */}
        <input
          ref={fileInputRef}
          type='file'
          accept='image/*'
          onChange={handleImageChange}
          className='hidden'
          disabled={isImageUploading}
        />
        {(imagePreview || isImageUploading) && (
          <div>
            {imagePreview && (
              <div className='relative inline-block'>
                <img
                  src={imagePreview}
                  alt='Preview'
                  className='max-h-48 rounded-xl object-cover'
                />
                <button
                  type='button'
                  onClick={handleRemoveImage}
                  disabled={isImageUploading}
                  className='absolute top-2 right-2 rounded-full bg-black/70 p-1.5 text-white hover:bg-black/90'
                >
                  <X className='h-4 w-4' />
                </button>
              </div>
            )}
            {isImageUploading && (
              <div className='flex items-center gap-2 text-sm text-zinc-500'>
                <Loader2 className='h-4 w-4 animate-spin' />
                Uploading...
              </div>
            )}
          </div>
        )}

        {/* Selected Options Preview */}
        {(watchedValues.deathDate ||
          watchedValues.location ||
          watchedValues.category ||
          (watchedValues.hashtags?.length || 0) > 0) && (
          <SelectedOptions
            deathDate={watchedValues.deathDate}
            birthDate={watchedValues.birthDate}
            location={watchedValues.location}
            category={watchedValues.category}
            tags={watchedValues.hashtags || []}
            onClearLocation={() =>
              form.setValue('location', undefined as never)
            }
            onClearCategory={() =>
              form.setValue('category', undefined as never)
            }
            onRemoveTag={handleRemoveTag}
          />
        )}

        {/* Toolbar */}
        <div className='border-t border-zinc-800 pt-3'>
          <BuryToolbar
            hasDate={!!watchedValues.deathDate}
            hasLocation={!!watchedValues.location}
            hasCategory={!!watchedValues.category}
            tagCount={watchedValues.hashtags?.length || 0}
            hasImage={!!imagePreview}
            showErrors={showErrors}
            onOpenDateSheet={() => sheetState.open('date')}
            onOpenLocationSheet={() => sheetState.open('location')}
            onOpenCategorySheet={() => sheetState.open('category')}
            onOpenTagSheet={() => sheetState.open('tag')}
            onImageClick={() => fileInputRef.current?.click()}
          />
        </div>

        {/* Error */}
        {error && (
          <div className='rounded-xl border border-red-800 bg-red-950/50 p-3 text-sm text-red-400'>
            {error}
          </div>
        )}

        {/* Submit Button - Right aligned */}
        <div className='flex justify-end'>
          <Button
            type='button'
            disabled={isFetching || isImageUploading}
            variant='primary'
            className='rounded-xl px-6 py-2.5'
            onClick={() => {
              if (!isValid) {
                setShowErrors(true);
              } else {
                form.handleSubmit(submit)();
              }
            }}
          >
            {isFetching || isImageUploading ? (
              <span className='flex items-center gap-2'>
                <Loader2 className='h-4 w-4 animate-spin' />
                {isEditMode ? 'Saving...' : 'Burying...'}
              </span>
            ) : isEditMode ? (
              'Save'
            ) : (
              <>
                <TombIcon size='sm' /> R.I.P.
              </>
            )}
          </Button>
        </div>
      </form>

      {/* Sheets */}
      <DateSheet
        isOpen={sheetState.isOpen('date')}
        onClose={sheetState.close}
        birthDate={watchedValues.birthDate}
        deathDate={watchedValues.deathDate}
        onBirthDateChange={(date) => form.setValue('birthDate', date)}
        onDeathDateChange={(date) =>
          form.setValue('deathDate', date, { shouldValidate: true })
        }
      />

      <LocationSheet
        isOpen={sheetState.isOpen('location')}
        onClose={sheetState.close}
        value={watchedValues.location}
        onChange={(location) =>
          form.setValue('location', location as never, { shouldValidate: true })
        }
      />

      <CategorySheet
        isOpen={sheetState.isOpen('category')}
        onClose={sheetState.close}
        value={watchedValues.category}
        onChange={(category) =>
          form.setValue('category', category ?? (undefined as never))
        }
      />

      <TagSheet
        isOpen={sheetState.isOpen('tag')}
        onClose={sheetState.close}
        tags={watchedValues.hashtags || []}
        onAddTag={handleAddTag}
        onRemoveTag={handleRemoveTag}
        suggestedTags={suggestedTags}
      />
    </div>
  );
}
