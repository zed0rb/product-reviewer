import { ref } from 'vue'
import type { Ref } from 'vue'
import type { ValidationResult } from 'vee-validate'

type UseAssetsOpts = {
  max?: number
  setFieldValue: (name: string, value: unknown, shouldValidate?: boolean) => void
  setFieldError: (name: string, msg: string) => void
  validateField: (name: string) => Promise<ValidationResult>
}

export function useProductAssets(
  initialKept: string[],
  field: 'images' | 'files',
  opts: UseAssetsOpts,
) {
  const kept: Ref<string[]> = ref([...initialKept])
  const added: Ref<File[]> = ref([])

  const max = typeof opts.max === 'number' ? opts.max : Infinity

  function add(list?: FileList) {
    if (!list?.length) return

    const remain = max - kept.value.length - added.value.length
    if (remain <= 0) {
      opts.setFieldError(
        field,
        field === 'images' ? `You can upload up to ${max} images.` : 'Too many files.',
      )
      return
    }

    const incoming = Array.from(list)
    const toAdd = incoming.slice(0, remain)

    if (toAdd.length < incoming.length) {
      opts.setFieldError(
        field,
        field === 'images' ? `You can upload up to ${max} images.` : 'Too many files.',
      )
    }

    toAdd.forEach((f) => added.value.push(f))

    const dt = new DataTransfer()
    added.value.forEach((f) => dt.items.add(f))
    opts.setFieldValue(field, dt.files, true)

    void opts.validateField(field)
  }

  function removeKept(idx: number) {
    if (idx < 0 || idx >= kept.value.length) return
    kept.value.splice(idx, 1)
  }

  function removeNew(idx: number) {
    if (idx < 0 || idx >= added.value.length) return
    added.value.splice(idx, 1)
    const dt = new DataTransfer()
    added.value.forEach((f) => dt.items.add(f))
    opts.setFieldValue(field, dt.files, true)
    void opts.validateField(field)
  }

  return {
    kept,
    added,
    add,
    removeKept,
    removeNew,
  }
}
