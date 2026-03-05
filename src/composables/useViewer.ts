import { ref } from 'vue'

export function useViewer() {
  const isLoading = ref(false)
  const isError = ref(false)
  const errorMessage = ref('')

  const handleLoadStart = () => {
    isLoading.value = true
    isError.value = false
    errorMessage.value = ''
  }

  const handleLoadSuccess = () => {
    isLoading.value = false
    isError.value = false
  }

  const handleLoadError = (err: Error) => {
    isLoading.value = false
    isError.value = true
    errorMessage.value = err.message || 'Failed to load preview'
  }

  return {
    isLoading,
    isError,
    errorMessage,
    handleLoadStart,
    handleLoadSuccess,
    handleLoadError
  }
}
