import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router"

import { toast } from "@/components"
import {
  billQuery,
  paymentResultQuery,
  remainingOf,
} from "@/features/tagihan/api"
import {
  closeMidtransPopup,
  openMidtransPayment,
  readConfirmedPayment,
  saveConfirmedPayment,
} from "@/features/tagihan/lib"
import type { Bill, Payment } from "@/types/tagihan"

import { usePayBill } from "./use-pay-bill"

const POLL_INTERVAL = 5_000

function useBillPaymentFlow({
  billId: billIdProp,
  trx: trxProp,
}: { billId?: string; trx?: string } = {}) {
  const routeParams = useParams()
  const billId = billIdProp ?? routeParams.billId ?? ""
  const finishPage = trxProp != null
  const navigate = useNavigate()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const query = useQuery(billQuery(billId))
  const [processing, setProcessing] = React.useState(false)
  const pay = usePayBill(billId)

  const trx = trxProp ?? params.get("trx")
  const result = useQuery({
    ...paymentResultQuery(trx ?? ""),
    enabled: !!trx && !processing,
    retry: false,
    refetchInterval: (q) =>
      q.state.data?.payment.status === "menunggu" ? POLL_INTERVAL : false,
  })
  const current = result.data?.payment.billId === billId ? result.data : null
  const { refetch } = result
  const [confirmedTrx, setConfirmedTrx] = React.useState(readConfirmedPayment)
  const markConfirmed = React.useCallback((trxId: string) => {
    saveConfirmedPayment(trxId)
    setConfirmedTrx(trxId)
  }, [])

  const setTrx = (value: string) => {
    if (finishPage) {
      navigate(
        `/wali/tagihan/${billId}/bayar?trx=${encodeURIComponent(value)}`,
        { replace: true }
      )
      return
    }
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set("trx", value)
        return next
      },
      { replace: true }
    )
  }

  const goToFinish = React.useCallback(
    (payment: Payment, gatewayStatus?: string) => {
      const query = new URLSearchParams({
        order_id: payment.number ?? payment.id,
      })
      if (gatewayStatus) query.set("transaction_status", gatewayStatus)
      navigate(`/wali/pembayaran/selesai?${query}`, { replace: true })
    },
    [navigate]
  )

  const openGateway = React.useCallback(
    (payment: Payment) => {
      openMidtransPayment(payment)
        .then((outcome) => {
          if (outcome === "success") {
            markConfirmed(payment.id)
            if (!finishPage) {
              goToFinish(payment, "settlement")
              return
            }
          }
          void refetch()
        })
        .catch(() =>
          toast.error("Halaman pembayaran gagal dibuka", {
            description: "Periksa koneksi Anda, lalu coba lagi.",
          })
        )
    },
    [refetch, markConfirmed, finishPage, goToFinish]
  )

  const billPaidElsewhere =
    current?.payment.status === "menunggu" && remainingOf(current.bill) === 0
  React.useEffect(() => {
    if (billPaidElsewhere) closeMidtransPopup()
  }, [billPaidElsewhere])

  const sawPending = React.useRef(false)
  React.useEffect(() => {
    if (finishPage || !current) return
    if (current.payment.status === "menunggu") {
      sawPending.current = true
      return
    }
    if (sawPending.current) {
      sawPending.current = false
      goToFinish(current.payment)
    }
  }, [finishPage, current, goToFinish])

  const shouldOpen =
    (location.state as { openGateway?: boolean } | null)?.openGateway === true
  const opened = React.useRef(false)
  React.useEffect(() => {
    if (opened.current) return
    if (!shouldOpen || current?.payment.status !== "menunggu") return
    if (remainingOf(current.bill) === 0) return
    opened.current = true
    navigate(`${location.pathname}${location.search}`, {
      replace: true,
      state: null,
    })
    if (confirmedTrx !== current.payment.id) openGateway(current.payment)
  }, [
    shouldOpen,
    current,
    confirmedTrx,
    navigate,
    location.pathname,
    location.search,
    openGateway,
  ])

  const retry = (bill: Bill) => {
    setProcessing(true)
    window.scrollTo({ top: 0 })
    pay.mutate(remainingOf(bill), {
      onSuccess: (next) => {
        setProcessing(false)
        setTrx(next.payment.id)
        if (next.payment.status === "menunggu") openGateway(next.payment)
      },
      onError: () => setProcessing(false),
    })
  }

  const backToBills = () => navigate("/wali/tagihan", { replace: true })

  return {
    billId,
    query,
    result,
    current,
    refetch,
    confirmedTrx,
    openGateway,
    retry,
    backToBills,
    navigate,
    processing,
    trx,
  }
}

export { useBillPaymentFlow }
