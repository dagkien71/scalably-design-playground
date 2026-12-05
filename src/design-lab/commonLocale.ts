import { useEffect, useState } from 'react'
import { useLabLocale, type LabLocale } from './labLocale'

type LocaleDict = Record<string, unknown>

const cache: Partial<Record<LabLocale, LocaleDict>> = {}
const pending: Partial<Record<LabLocale, Promise<LocaleDict>>> = {}

/** Exact fallback values sourced verbatim from `public/locales/{en,ja}/common.json`. */
const FALLBACK: Record<LabLocale, Record<string, string>> = {
  en: {
    'label.chooseCommunity': 'Choose a Community',
    'label.all': 'All',
    'label.public': 'public',
    'label.private': 'private',
    'label.members': 'Members',
    'label.membersOnly': 'Group Members only',
    'label.memberCardHolder': 'Digital Card Holder',
    'label.search': 'Search...',
    'label.loading': 'Loading...',
    'label.back': 'Back',
    'label.detail': 'Detail',
    'label.stock': 'Stock',
    'label.quantity': 'Quantity',
    'label.total': 'Total',
    'label.close': 'Close',
    'label.confirm': 'Confirm',
    'label.orderSummary': 'Order Summary',
    'label.noResultsFound': 'No results found',
    'label.community': 'Group',
    'label.exploreGroupStore': 'Explore Group Store',
    'label.backToStore': 'Back to Store',
    'message.nothingOnSale': 'Nothing is on sales',
    'nav.price': 'Price',
    'memberCard.taxIncluded': 'Tax Included',
    'management.viewStore': 'View Store'
  },
  ja: {
    'label.chooseCommunity': 'コミュニティを選択してください',
    'label.all': 'すべて',
    'label.public': '公開',
    'label.private': 'プライベート',
    'label.members': 'メンバー',
    'label.membersOnly': 'グループメンバー限定',
    'label.memberCardHolder': 'デジタルカード保有者',
    'label.search': '検索',
    'label.loading': '読み込み中...',
    'label.back': '戻る',
    'label.detail': '詳細',
    'label.stock': '在庫',
    'label.quantity': '数量',
    'label.total': '合計',
    'label.close': '閉じる',
    'label.confirm': '確認',
    'label.orderSummary': '注文概要',
    'label.noResultsFound': '検索結果が見つかりませんでした',
    'label.community': 'グループ',
    'label.exploreGroupStore': 'グループストアを見る',
    'label.backToStore': 'ストアに戻る',
    'message.nothingOnSale': '現在販売中の商品はございません。',
    'nav.price': '価格',
    'memberCard.taxIncluded': '税込み',
    'management.viewStore': 'ストアを見る'
  },
  vi: {
    'label.chooseCommunity': 'Chọn Cộng đồng',
    'label.all': 'Tất cả',
    'label.public': 'công khai',
    'label.private': 'riêng tư',
    'label.members': 'Thành viên',
    'label.membersOnly': 'Chỉ Thành viên nhóm',
    'label.memberCardHolder': 'Người giữ Thẻ số',
    'label.search': 'Tìm kiếm...',
    'label.loading': 'Đang tải...',
    'label.back': 'Quay lại',
    'label.detail': 'Chi tiết',
    'label.stock': 'Tồn kho',
    'label.quantity': 'Số lượng',
    'label.total': 'Tổng cộng',
    'label.close': 'Đóng',
    'label.confirm': 'Xác nhận',
    'label.orderSummary': 'Tóm tắt đơn hàng',
    'label.noResultsFound': 'Không tìm thấy kết quả',
    'label.community': 'Nhóm',
    'label.exploreGroupStore': 'Khám phá Cửa hàng nhóm',
    'label.backToStore': 'Quay lại Cửa hàng',
    'message.nothingOnSale': 'Hiện chưa có sản phẩm đang bán',
    'nav.price': 'Giá',
    'memberCard.taxIncluded': 'Đã bao gồm thuế',
    'management.viewStore': 'Xem Cửa hàng'
  }
}

function resolvePath(dict: LocaleDict | undefined, key: string): string | undefined {
  if (!dict) return undefined
  let cur: unknown = dict
  for (const part of key.split('.')) {
    if (cur && typeof cur === 'object' && part in (cur as Record<string, unknown>)) {
      cur = (cur as Record<string, unknown>)[part]
    } else {
      return undefined
    }
  }
  return typeof cur === 'string' ? cur : undefined
}

async function loadCommonJson(locale: LabLocale): Promise<LocaleDict> {
  if (cache[locale]) return cache[locale] as LocaleDict
  if (!pending[locale]) {
    pending[locale] = fetch(`/locales/${locale}/common.json`)
      .then((r) => (r.ok ? (r.json() as Promise<LocaleDict>) : {}))
      .then((json) => {
        cache[locale] = json
        return json
      })
      .catch(() => ({}))
  }
  return pending[locale] as Promise<LocaleDict>
}

/**
 * Reads official terminology directly from `public/locales/{en,ja}/common.json`
 * synced to `useLabLocale()`.
 */
export function useCommonLocale() {
  const { locale } = useLabLocale()
  const [dict, setDict] = useState<LocaleDict | undefined>(() => cache[locale])

  useEffect(() => {
    let active = true
    if (cache[locale]) {
      setDict(cache[locale])
      return
    }
    loadCommonJson(locale).then((loaded) => {
      if (active) setDict(loaded)
    })
    return () => {
      active = false
    }
  }, [locale])

  const tc = (key: string): string => {
    return resolvePath(dict, key) ?? FALLBACK[locale]?.[key] ?? FALLBACK.en[key] ?? key
  }

  return { locale, isJa: locale === 'ja', tc }
}
