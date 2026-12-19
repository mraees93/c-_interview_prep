// VIOLATION

// using System;

// public class PublicationPayload
// {
//     public string VolumeId { get; set; } = string.Empty;
//     public string RawText { get; set; } = string.Empty;
// }

// public class LocalDiskWriter
// {
//     public void SaveToStorage(string id, string text)
//     {
//         Console.WriteLine($"[DISK WRITE] Volume {id} committed to local storage.");
//     }
// }

// public class PublicationEngine
// {
//     private readonly LocalDiskWriter _diskWriter;

//     public PublicationEngine()
//     {
//         _diskWriter = new LocalDiskWriter();
//     }

//     public void FinalisePublication(PublicationPayload payload, string publicationType)
//     {
//         Console.WriteLine($"Initiating publication sequence for Volume: {payload.VolumeId}...");

//         if (publicationType == "StatuteBook")
//         {
//             payload.RawText = $"[OFFICIAL GOVERNMENT GAZETTE]\n{payload.RawText}";
//         }
//         else if (publicationType == "LawJournal")
//         {
//             payload.RawText = $"[PEER REVIEWED JOURNAL]\n{payload.RawText}";
//         }
//         else if (publicationType == "LiveCourtFeed")
//         {
//             throw new NotSupportedException("Live court feeds cannot be statically formatted or compiled into physical volumes!");
//         }

//         _diskWriter.SaveToStorage(payload.VolumeId, payload.RawText);
//     }
// }


using System;

public class PublicationPayload
{
    public string VolumeId { get; set; } = string.Empty;
    public string RawText { get; set; } = string.Empty;
}

public class LocalDiskWriter : IStorageHandler
{
    public void SaveToStorage(string id, string text)
    {
        Console.WriteLine($"[DISK WRITE] Volume {id} committed to local storage.");
    }
}
public interface IStorageHandler
{
    void SaveToStorage(string id, string text);
}
public interface IPublicationHandler
{
    string FinalisePublication(PublicationPayload payload);
}
public class StatuteBook : IPublicationHandler
{
    public string FinalisePublication(PublicationPayload payload)
    {
        return $"[OFFICIAL GOVERNMENT GAZETTE]\n{payload.RawText}";
    }
}
public class LawJournal : IPublicationHandler
{
    public string FinalisePublication(PublicationPayload payload)
    {
        return $"[PEER REVIEWED JOURNAL]\n{payload.RawText}";
    }
}
public class PublicationEngine
{
    private readonly IStorageHandler _storageHandler;

    public PublicationEngine(IStorageHandler storageHandler)
    {
        _storageHandler = storageHandler;
    }

    public void ProcessPublication(PublicationPayload payload, IPublicationHandler publicationHandler)
    {
        Console.WriteLine($"Initiating publication sequence for Volume: {payload.VolumeId}...");

        string formattedText = publicationHandler.FinalisePublication(payload);

        _storageHandler.SaveToStorage(payload.VolumeId, formattedText);
    }
}
