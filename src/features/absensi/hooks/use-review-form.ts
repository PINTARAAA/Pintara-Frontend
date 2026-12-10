import * as React from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router"

import { toast } from "@/components"
import {
  isAlreadyProcessedError,
  sessionQuery,
  submitReview,
} from "@/features/absensi/api"
import { getErrorMessage, queryKeys } from "@/lib/api"

function useReviewForm(sessionId: string) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [rating, setRating] = React.useState(0)
  const [comment, setComment] = React.useState("")
  const [ratingError, setRatingError] = React.useState(false)

  const submit = useMutation({
    mutationFn: () => submitReview(sessionId, { rating, comment }),
    networkMode: "always",
    onSuccess: (updated) => {
      queryClient.setQueryData(sessionQuery(sessionId).queryKey, updated)
      void queryClient.invalidateQueries({ queryKey: queryKeys.absensi.list })
      toast.success("Ulasan terkirim", {
        description: "Terima kasih atas masukan Anda.",
      })
      navigate("/wali/absensi", { replace: true })
    },
    onError: (error) => {
      if (isAlreadyProcessedError(error)) {
        toast.error("Ulasan tidak bisa dikirim", {
          description: `${getErrorMessage(error).replace(/\.?$/, ".")} Status terbaru ditampilkan.`,
        })
        void queryClient.invalidateQueries({ queryKey: queryKeys.absensi.all })
        navigate(`/wali/absensi/${sessionId}`, { replace: true })
        return
      }
      toast.error("Ulasan gagal dikirim", {
        description: getErrorMessage(error),
      })
    },
  })

  const chooseRating = (value: number) => {
    setRating(value)
    setRatingError(false)
  }

  const handleSubmit = () => {
    if (rating === 0) {
      setRatingError(true)
      return
    }
    submit.mutate()
  }

  return {
    rating,
    comment,
    setComment,
    ratingError,
    chooseRating,
    submit,
    handleSubmit,
  }
}

export { useReviewForm }
