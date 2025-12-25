// 'use client'

// import React from 'react'
// import header from '@/styles/Header.module.css'

// export const Header = () => {
// 	const handleFileClick = () => {
// 		console.log('Кнопка Файл нажата')
// 		// TODO: здесь будет логика работы с файлом (загрузка/сохранение)
// 	}

// 	const handleViewClick = () => {
// 		console.log('Кнопка Вид нажата')
// 		// TODO: здесь можно переключать режим отображения
// 	}

// 	return (
// 		<header className={header['header']}>
// 			<img src='/images/logo.png' alt='Логотип' className={header.logo} />
// 			<div className={header['file-info']}>
// 				<div className={header['file-name']}>Наименование файла</div>
// 				<div className={header['file-buttons']}>
// 					<button onClick={handleFileClick}>Файл</button>
// 					<button onClick={handleViewClick}>Вид</button>
// 				</div>
// 			</div>
// 		</header>
// 	)
// }

'use client'

import React, { useRef, useState } from 'react'
import header from '@/styles/Header.module.css'

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8001'

export const Header = () => {
	const [isFileMenuOpen, setIsFileMenuOpen] = useState(false)
	const fileInputRef = useRef<HTMLInputElement | null>(null)

	const toggleFileMenu = () => {
		setIsFileMenuOpen(prev => !prev)
	}

	// Открыть диалог выбора файла
	const handleImportClick = () => {
		fileInputRef.current?.click()
	}

	// Отправка выбранного файла на backend
	const handleFileChange = async (
		event: React.ChangeEvent<HTMLInputElement>
	) => {
		const file = event.target.files?.[0]
		if (!file) return

		const formData = new FormData()
		formData.append('file', file)

		try {
			const res = await fetch(`${API_URL}/plan/import`, {
				method: 'POST',
				body: formData, // Content-Type выставится автоматически
			}) // [web:160][web:170]

			if (!res.ok) {
				console.error('Ошибка импорта плана', await res.text())
				alert('Не удалось загрузить план')
				return
			}

			alert('План успешно загружен. Обнови страницу, если нужно.')
		} catch (e) {
			console.error('Ошибка сети при импорте плана', e)
			alert('Ошибка сети при загрузке плана')
		} finally {
			// чтобы повторно выбрать тот же файл
			event.target.value = ''
		}
	}

	// Экспорт плана: запрос к API и скачивание файла
	const handleExportClick = async () => {
		try {
			const res = await fetch(`${API_URL}/plan/export`, {
				method: 'GET',
			}) // [web:168]

			if (!res.ok) {
				console.error('Ошибка экспорта плана', await res.text())
				alert('Не удалось выгрузить план')
				return
			}

			const blob = await res.blob()
			const url = URL.createObjectURL(blob) // [web:178]
			const link = document.createElement('a')
			link.href = url
			link.download = 'plan.json' // при необходимости поменяй расширение/имя
			document.body.appendChild(link)
			link.click()
			link.remove()
			URL.revokeObjectURL(url) // освобождаем память [web:167][web:171]
		} catch (e) {
			console.error('Ошибка сети при экспорте плана', e)
			alert('Ошибка сети при выгрузке плана')
		}
	}

	return (
		<header className={header['header']}>
			<img src='/images/logo.png' alt='Логотип' className={header.logo} />
			<div className={header['file-info']}>
				<div className={header['file-name']}>Наименование файла</div>

				<div className={header['file-buttons']}>
					<button onClick={toggleFileMenu}>Файл</button>
					<button>Вид</button>

					{isFileMenuOpen && (
						<div className={header['file-menu']}>
							<button onClick={handleImportClick}>Загрузить план…</button>
							<button onClick={handleExportClick}>Экспорт плана</button>
						</div>
					)}

					{/* Скрытый input для выбора файла */}
					<input
						ref={fileInputRef}
						type='file'
						accept='.json,.xlsx,.csv'
						style={{ display: 'none' }}
						onChange={handleFileChange}
					/>
				</div>
			</div>
		</header>
	)
}
