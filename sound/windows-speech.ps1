param([string]$Job, [string]$Wave, [string]$Lines, [string]$Pieces, [string]$Out, [int]$Rate = 1, [string]$Voice = '')
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$utf8 = New-Object System.Text.UTF8Encoding $false

if ($Job -eq 'speak') {
	$text = [System.IO.File]::ReadAllLines($Lines, [System.Text.Encoding]::UTF8) | Where-Object { $_.Trim() }
	$speaker = New-Object System.Speech.Synthesis.SpeechSynthesizer
	$clear = 'Microsoft Zira Desktop'
	if (-not $Voice -and ($speaker.GetInstalledVoices() | Where-Object { $_.Enabled -and $_.VoiceInfo.Name -eq $clear })) { $Voice = $clear }
	if ($Voice) { $speaker.SelectVoice($Voice) }
	$speaker.Rate = $Rate
	$format = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo 22050, ([System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen), ([System.Speech.AudioFormat.AudioChannel]::Mono)
	$speaker.SetOutputToWaveFile($Wave, $format)
	foreach ($line in $text) { $speaker.Speak($line) }
	$speaker.Dispose()
	exit 0
}

$known = [System.Speech.Recognition.SpeechRecognitionEngine]::InstalledRecognizers() | Where-Object { $_.Culture.Name -like 'en*' } | Select-Object -First 1
if (-not $known) { Write-Output 'NO-RECOGNISER'; exit 4 }

function Read-Piece($piece) {
	$ear = New-Object System.Speech.Recognition.SpeechRecognitionEngine $known
	$ear.BabbleTimeout = [TimeSpan]::Zero
	$ear.InitialSilenceTimeout = [TimeSpan]::Zero
	$ear.EndSilenceTimeout = [TimeSpan]::FromSeconds(0.15)
	$ear.EndSilenceTimeoutAmbiguous = [TimeSpan]::FromSeconds(0.3)
	if (-not $piece.loose) { $ear.UpdateRecognizerSetting('CFGConfidenceRejectionThreshold', 0) }
	foreach ($line in $piece.lines) {
		$phrase = New-Object System.Speech.Recognition.GrammarBuilder
		$phrase.Culture = $known.Culture
		foreach ($word in $line.Split(' ')) { $phrase.Append($word) }
		$ear.LoadGrammar((New-Object System.Speech.Recognition.Grammar $phrase))
	}
	if ($piece.loose) {
		$dictation = New-Object System.Speech.Recognition.DictationGrammar
		$dictation.Weight = 0.15
		$ear.LoadGrammar($dictation)
	}
	$ear.SetInputToWaveFile($piece.wave)
	$rows = New-Object System.Collections.ArrayList
	Register-ObjectEvent $ear SpeechRecognized -SourceIdentifier heard
	Register-ObjectEvent $ear RecognizeCompleted -SourceIdentifier done
	$ear.RecognizeAsync([System.Speech.Recognition.RecognizeMode]::Multiple)
	while ($true) {
		$news = Wait-Event -Timeout 120
		if ($null -eq $news) { break }
		Remove-Event -EventIdentifier $news.EventIdentifier
		if ($news.SourceIdentifier -eq 'done') { break }
		$result = $news.SourceEventArgs.Result
		$base = $result.Audio.AudioPosition.TotalSeconds
		foreach ($word in $result.Words) {
			$part = $result.GetAudioForWordRange($word, $word)
			$start = ($base + $part.AudioPosition.TotalSeconds).ToString('0.000', [cultureinfo]::InvariantCulture)
			$sure = $word.Confidence.ToString('0.000', [cultureinfo]::InvariantCulture)
			[void]$rows.Add(('{{"text":{0},"start":{1},"sure":{2}}}' -f (ConvertTo-Json ([string]$word.Text) -Compress), $start, $sure))
		}
	}
	Unregister-Event -SourceIdentifier heard
	Unregister-Event -SourceIdentifier done
	$ear.Dispose()
	'[' + ($rows -join ',') + ']'
}

$list = [System.IO.File]::ReadAllText($Pieces, [System.Text.Encoding]::UTF8) | ConvertFrom-Json
$results = foreach ($piece in $list) { Read-Piece $piece | Where-Object { $_ -is [string] } }
[System.IO.File]::WriteAllText($Out, '[' + (@($results) -join ",`n") + ']', $utf8)
